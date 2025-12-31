import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      success: true,
      message: 'Call Service is running',
      timestamp: new Date().toISOString(),
    };
  }
}
