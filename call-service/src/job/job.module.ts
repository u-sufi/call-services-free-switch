import { Module, forwardRef } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Cdr } from '../models';
import { CdrModule } from '../cdr/cdr.module';
import { JobService } from './job.service';
import { TranscriptionProcessor } from './processors/transcription.processor';
import { SentimentAnalysisProcessor } from './processors/sentiment-analysis.processor';
import { AIModule, AIConfig } from '@ahk-enterprise/integrations';

@Module({
  imports: [
    SequelizeModule.forFeature([Cdr]),
    forwardRef(() => CdrModule),
    AIModule.forRootAsync({
      useFactory: () => {
        const provider = (process.env.AI_PROVIDER || 'openai') as 'openai' | 'azure-openai';
        const config: AIConfig = {
          provider,
          openai: {
            apiKey: process.env.OPENAI_API_KEY || '',
            baseURL: process.env.OPENAI_BASE_URL,
                 defaultModel: process.env.OPENAI_MODEL || 'gpt-4o',
          },
          retryConfig: {
            maxRetries: 3,
            retryDelay: 1000,
          },
        };
        return config;
      },
    }),
  ],
  providers: [JobService, TranscriptionProcessor, SentimentAnalysisProcessor],
  exports: [JobService],
})
export class JobModule {}

