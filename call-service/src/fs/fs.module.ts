import { Module } from '@nestjs/common';
import { FsController } from './fs.controller';
import { CallController } from './call.controller';
import { FsService } from './fs.service';
import { CdrModule } from '../cdr/cdr.module';
import { ContactModule } from '../contact/contact.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { Cdr, Contact, Agent } from '../models';
import { AgentService } from '../agent/agent.service';
import { AgentModule } from '../agent/agent.module';
import { EslModule } from '../esl/esl.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Cdr, Contact, Agent]),
    CdrModule,
    ContactModule,
    AgentModule,
    EslModule,
    AuthModule,
  ],
  controllers: [FsController, CallController],
  providers: [FsService, AgentService],
})
export class FsModule {}
