import { Worker, Job } from 'bullmq';
import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { CdrService } from '../../cdr/cdr.service';
import { JobService } from '../job.service';
import FormData from 'form-data';
import axios from 'axios';
import { StorageService } from '@ahk-enterprise/integrations';
import { sleep } from '../../shared/utils';
import { Cdr } from '../../models';

interface TranscriptionJobData {
  blobName: string;
}

@Injectable()
export class TranscriptionProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TranscriptionProcessor.name);
  private worker!: Worker;

  private readonly recordingsContainer =
    process.env.AZURE_RECORDINGS_CONTAINER || 'call-recordings';

  constructor(
    private readonly cdrService: CdrService,
    private readonly jobService: JobService,
    private readonly storageService: StorageService
  ) {}

  onModuleInit() {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      ...(process.env.REDIS_PASSWORD && {
        password: process.env.REDIS_PASSWORD,
      }),
    };

    this.worker = new Worker<TranscriptionJobData>(
      'transcription',
      async (job: Job<TranscriptionJobData>) => {
        await this.process(job);
      },
      {
        connection: redisConfig,
        concurrency: parseInt(process.env.TRANSCRIPTION_CONCURRENCY || '2', 10),
        limiter: {
          max: 5,
          duration: 60000, // 5 jobs per minute
        },
      }
    );

    this.worker.on('completed', (job) => {
      this.logger.log(`Transcription job ${job.id} completed`);
    });

    this.worker.on('failed', (job, error) => {
      this.logger.error(
        `Transcription job ${job?.id} failed: ${error.message}`,
        error.stack
      );
    });

    this.worker.on('error', (error) => {
      this.logger.error(
        `Transcription worker error: ${error.message}`,
        error.stack
      );
    });

    this.logger.log('Transcription worker initialized');
  }

  private async waitAndFindCdr(recordingName: string): Promise<Cdr> {
    const MAX_RETRIES = 3;
    const DELAY_MS = 5000;

    let cdr: Cdr | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      // Try to find the CDR
      cdr = await this.cdrService.find({ recording: recordingName });

      if (cdr) {
        return cdr; // found ✔️
      }

      // If not found and attempts left → wait and retry
      if (attempt < MAX_RETRIES) {
        await sleep(DELAY_MS);
      }
    }

    // Still not found after 3 tries
    throw new Error(
      `CDR not found after ${MAX_RETRIES} attempts (recording: ${recordingName})`
    );
  }

  private async transcribeWithOpenAI(
    audioBuffer: Buffer,
    filename: string,
    contentType = 'audio/wav' // or whatever your CDRs actually are
  ): Promise<string> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not set');
    }

    const formData = new FormData();

    // Buffer only, never touches disk
    formData.append('file', audioBuffer, {
      filename,
      contentType,
    });

    formData.append('model', 'whisper-1');
    formData.append('language', 'en');

    const response = await axios.post(
      'https://api.openai.com/v1/audio/transcriptions',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${apiKey}`,
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 300000, // 5 minutes timeout for long audio files
      }
    );

    return response.data.text;
  }

  private async process(job: Job<TranscriptionJobData>): Promise<void> {
    const { blobName: recordingName } = job.data;
    this.logger.log(`Processing transcription for blob: ${recordingName}`);

    try {
      this.logger.log(
        `Downloading recording from Azure Blob Storage. Container: ${this.recordingsContainer}, Blob: ${recordingName}`
      );

      // 1) Download into memory from Azure (NO disk storage)
      const audioBuffer = await this.storageService.downloadFile(
        this.recordingsContainer,
        recordingName
      );

      this.logger.log(
        `Starting transcription for blob ${recordingName} (size: ${audioBuffer.length} bytes)`
      );

      // 2) Transcribe with OpenAI Whisper
      let transcript = await this.transcribeWithOpenAI(
        audioBuffer,
        recordingName
        // optionally detect content type from metadata if you store it
      );

      if (!transcript || !transcript.trim()) {
        throw new Error('Transcription returned empty result');
      }

      // 3) Validate if transcript is a real conversation (not music/song)
      const transcriptLower = transcript.toLowerCase().trim();
      const isInvalidAudio =
        transcriptLower.length < 20 || // Too short to be a conversation
        transcriptLower.match(
          /^(la|na|da|do|re|mi|fa|sol|ti|ah|oh|um|hmm|yeah|yes|no|ok|okay|hello|hi)$/i
        ) || // Single words
        transcriptLower.match(/^[^\w\s]*$/); // Only special characters

      // Check for music/song indicators
      const musicIndicators = [
        'musical',
        'instrumental',
        'melody',
        'song',
        'tune',
        'beat',
        'rhythm',
      ];

      const hasMusicIndicators = musicIndicators.some((indicator) =>
        transcriptLower.includes(indicator)
      );

      const cdr = await this.waitAndFindCdr(recordingName);

      if (isInvalidAudio || hasMusicIndicators) {
        const errorMessage = `Invalid audio detected: This appears to be music/song or non-conversational audio, not a phone call conversation. Transcript: "${transcript.substring(
          0,
          100
        )}..."`;
        this.logger.warn(
          `Invalid audio for blob ${recordingName}: ${errorMessage}`
        );

        // Save error message as transcript so user knows why sentiment analysis was skipped
        await this.cdrService.update(cdr.id, {
          transcript: `[INVALID AUDIO - NOT A CONVERSATION] ${errorMessage}`,
        });

        // Don't trigger sentiment analysis for invalid audio
        this.logger.log(
          `Skipping sentiment analysis for CDR ${cdr.id} - invalid audio detected`
        );
        return;
      }

      await this.cdrService.update(cdr.id, {
        transcript,
      });

      this.logger.log(`Transcription completed for CDR: ${cdr.id}`);

      // 5) Trigger sentiment analysis job after transcription is saved
      await this.jobService.addSentimentAnalysisJob(cdr.id);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to transcribe blob ${recordingName}: ${errorMessage}`,
        error instanceof Error ? error.stack : undefined
      );
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.worker.close();
    this.logger.log('Transcription worker closed');
  }
}
