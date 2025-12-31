import { Worker, Job } from 'bullmq';
import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { CdrService } from '../../cdr/cdr.service';
import { AIService } from '@ahk-enterprise/integrations';

interface SentimentAnalysisJobData {
  cdrId: string;
}

interface SentimentAnalysisResult {
  analysis: string;
  redFlag: boolean;
}

@Injectable()
export class SentimentAnalysisProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SentimentAnalysisProcessor.name);
  private worker!: Worker;

  constructor(
    private readonly cdrService: CdrService,
    private readonly aiService: AIService
  ) {}

  onModuleInit() {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
      ...(process.env.REDIS_PASSWORD && { password: process.env.REDIS_PASSWORD }),
    };

    this.worker = new Worker<SentimentAnalysisJobData>(
      'sentiment-analysis',
      async (job: Job<SentimentAnalysisJobData>) => {
        await this.process(job);
      },
      {
        connection: redisConfig,
        concurrency: parseInt(process.env.SENTIMENT_ANALYSIS_CONCURRENCY || '3', 10),
        limiter: {
          max: 10,
          duration: 60000, // 10 jobs per minute
        },
      }
    );

    this.worker.on('completed', (job) => {
      this.logger.log(`Sentiment analysis job ${job.id} completed`);
    });

    this.worker.on('failed', (job, error) => {
      this.logger.error(
        `Sentiment analysis job ${job?.id} failed: ${error.message}`,
        error.stack
      );
    });

    this.worker.on('error', (error) => {
      this.logger.error(`Sentiment analysis worker error: ${error.message}`, error.stack);
    });

    this.logger.log('Sentiment analysis worker initialized');
  }

  private async process(job: Job<SentimentAnalysisJobData>): Promise<void> {
    const { cdrId } = job.data;
    this.logger.log(`Processing sentiment analysis for CDR: ${cdrId}`);

    try {
      const cdr = await this.cdrService.findOne(cdrId);

      if (!cdr.transcript) {
        throw new Error(`No transcript found for CDR: ${cdrId}`);
      }

      // Check if transcript is invalid (music/song detected)
      if (cdr.transcript.includes('[INVALID AUDIO - NOT A CONVERSATION]')) {
        this.logger.warn(`Skipping sentiment analysis for CDR ${cdrId} - invalid audio detected`);
        await this.cdrService.update(cdrId, {
          sentimentAnalysis: 'Cannot analyze: This audio is not a phone conversation (appears to be music/song or non-conversational audio).',
          redFlag: false,
        });
        return;
      }

      // Validate transcript is a real conversation
      const transcriptLower = cdr.transcript.toLowerCase().trim();
      const isNotConversation =
        transcriptLower.length < 30 || // Too short
        transcriptLower.match(/^(subscribe|like|share|hit the bell|musical|instrumental|song|tune)/i) || // Music indicators
        !transcriptLower.match(/\b(hello|hi|thank you|please|can you|i need|help|customer|agent|call|phone)\b/i); // No conversation keywords

      if (isNotConversation) {
        this.logger.warn(`Invalid conversation transcript for CDR ${cdrId}`);
        await this.cdrService.update(cdrId, {
          sentimentAnalysis: 'Cannot analyze: This does not appear to be a phone conversation between an agent and customer. The transcript may be from music, song, or other non-conversational audio.',
          redFlag: false,
        });
        return;
      }

      const prompt = `You are analyzing a phone call transcription between a customer service agent and a customer.

IMPORTANT VALIDATION:
- If this transcription is NOT a real conversation (e.g., it's music, song, promotional content, or non-conversational audio), respond with: "This is not a valid phone conversation. Cannot perform sentiment analysis."
- Only proceed if this is a genuine conversation between an agent and customer.

If valid conversation, perform a brief sentiment analysis (2-3 lines maximum) and determine if it contains any red flags.

RED FLAG DEFINITION:
A red flag means any instance where:
- Contact information is being exchanged (phone numbers, emails, addresses)
- There is an attempt to move the conversation outside the platform (WhatsApp, personal phone, email, other platforms)
- Agent or customer suggests communicating through external channels

Provide the output strictly in the following JSON format:

{
  "analysis": "<brief 2-3 line sentiment summary OR error message if not a conversation>",
  "redFlag": <true or false>
}

Transcription:
${cdr.transcript}`;

      const schema = {
        name: 'SentimentAnalysis',
        description: 'Sentiment analysis result with red flag detection',
        strict: true,
        schema: {
          type: 'object',
          properties: {
            analysis: {
              type: 'string',
              description: 'Sentiment analysis and key observations',
            },
            redFlag: {
              type: 'boolean',
              description: 'Whether red flags were detected',
            },
          },
          required: ['analysis', 'redFlag'],
          additionalProperties: false,
        },
      };

      const result = await this.aiService.generateStructuredOutput<SentimentAnalysisResult>(
        {
          prompt,
          schema,
          model: process.env.OPENAI_MODEL || 'gpt-4o',
        }
      );

      await this.cdrService.update(cdrId, {
        sentimentAnalysis: result.analysis,
        redFlag: result.redFlag,
      });

      this.logger.log(`Sentiment analysis completed for CDR: ${cdrId}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Failed to analyze sentiment for CDR ${cdrId}: ${errorMessage}`,
        error instanceof Error ? error.stack : undefined
      );
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.worker.close();
    this.logger.log('Sentiment analysis worker closed');
  }
}

