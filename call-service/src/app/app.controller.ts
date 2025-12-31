import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'call-service',
    };
  }

  @Get()
  getRoot() {
    return {
      message: 'Call Service API',
      version: '1.0.0',
      endpoints: {
        health: '/health',
        agents: '/api/agents',
        cdrs: '/api/cdrs',
        freeswitch: {
          directory: '/fs/directory',
          dialplan: '/fs/dialplan',
          cdr: '/fs/cdr',
          recording: '/fs/recording',
        },
      },
    };
  }
}
