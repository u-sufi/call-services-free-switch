import { forwardRef, Module } from '@nestjs/common';
import { FsController } from './fs.controller';
import { FsService } from './fs.service';
import { CdrModule } from '../cdr/cdr.module';
import { ContactModule } from '../contact/contact.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { Cdr, Contact, Agent } from '../models';
import { AgentService } from '../agent/agent.service';
import { AgentModule } from '../agent/agent.module';
import { JobModule } from '../job/job.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Cdr, Contact, Agent]),
    CdrModule,
    ContactModule,
    AgentModule,
    forwardRef(() => JobModule),
  ],
  controllers: [FsController],
  providers: [FsService, AgentService],
})
export class FsModule {}
