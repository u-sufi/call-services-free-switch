import { Module } from '@nestjs/common';
import { EslService } from './esl.service';

@Module({
  providers: [EslService],
  exports: [EslService],
})
export class EslModule {}
