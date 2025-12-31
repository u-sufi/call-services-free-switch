// src/cdr/cdr.module.ts
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Cdr, Contact, Agent } from '../models';
import { CdrService } from './cdr.service';
import { CdrController } from './cdr.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Cdr, Contact, Agent]),
    AuthModule,
  ],
  controllers: [CdrController],
  providers: [CdrService],
  exports: [CdrService],
})
export class CdrModule {}
