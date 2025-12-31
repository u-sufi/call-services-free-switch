// src/cdr/cdr.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Cdr, Contact, Agent } from '../models';
import { CdrService } from './cdr.service';
import { CdrController } from './cdr.controller';

@Module({
  imports: [SequelizeModule.forFeature([Cdr, Contact, Agent])],
  controllers: [CdrController],
  providers: [CdrService],
  exports: [CdrService],
})
export class CdrModule {}
