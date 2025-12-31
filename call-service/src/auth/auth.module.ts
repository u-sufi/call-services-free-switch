import { Module } from '@nestjs/common';
import { ApiKeyGuard } from './api-key.guard';
import { ProjectModule } from '../project/project.module';

@Module({
  imports: [ProjectModule],
  providers: [ApiKeyGuard],
  exports: [ApiKeyGuard, ProjectModule], // Re-export ProjectModule so its providers are available
})
export class AuthModule {}

