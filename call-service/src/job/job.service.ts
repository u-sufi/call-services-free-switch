import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Queue, QueueEvents } from 'bullmq';

@Injectable()
export class JobService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(JobService.name);
  private transcriptionQueue!: Queue;
  private sentimentAnalysisQueue!: Queue;
  private transcriptionQueueEvents!: QueueEvents;
  private sentimentAnalysisQueueEvents!: QueueEvents;

  onModuleInit() {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      ...(process.env.REDIS_PASSWORD && { password: process.env.REDIS_PASSWORD }),
    };

    this.transcriptionQueue = new Queue('transcription', {
      connection: redisConfig,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      },
    });

    this.sentimentAnalysisQueue = new Queue('sentiment-analysis', {
      connection: redisConfig,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      },
    });

    this.transcriptionQueueEvents = new QueueEvents('transcription', {
      connection: redisConfig,
    });

    this.sentimentAnalysisQueueEvents = new QueueEvents('sentiment-analysis', {
      connection: redisConfig,
    });

    this.setupEventListeners();
    this.logger.log('Job queues initialized');
  }

  private setupEventListeners() {
    this.transcriptionQueueEvents.on('completed', ({ jobId }) => {
      this.logger.log(`Transcription job ${jobId} completed`);
    });

    this.transcriptionQueueEvents.on('failed', ({ jobId, failedReason }) => {
      this.logger.error(
        `Transcription job ${jobId} failed: ${failedReason}`
      );
    });

    this.sentimentAnalysisQueueEvents.on('completed', ({ jobId }) => {
      this.logger.log(`Sentiment analysis job ${jobId} completed`);
    });

    this.sentimentAnalysisQueueEvents.on('failed', ({ jobId, failedReason }) => {
      this.logger.error(
        `Sentiment analysis job ${jobId} failed: ${failedReason}`
      );
    });
  }

  async addTranscriptionJob(blobName: string) {
    await this.transcriptionQueue.add('transcribe', { blobName });
    this.logger.log(`Added transcription job for blob: ${blobName}`);
  }

  async addSentimentAnalysisJob(cdrId: string) {
    await this.sentimentAnalysisQueue.add('analyze-sentiment', { cdrId });
    this.logger.log(`Added sentiment analysis job for CDR: ${cdrId}`);
  }

  async onModuleDestroy() {
    await this.transcriptionQueue.close();
    await this.sentimentAnalysisQueue.close();
    await this.transcriptionQueueEvents.close();
    await this.sentimentAnalysisQueueEvents.close();
  }
}

