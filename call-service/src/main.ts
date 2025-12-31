import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { AppModule } from './app/app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { initializeSentry, Sentry } from '@ahk-enterprise/shared';

// Initialize Sentry FIRST
initializeSentry({
  dsn: process.env.SENTRY_DSN_CALL_SERVICE || '',
  serviceName: 'call-service',
  environment: process.env.NODE_ENV || 'development',
  release: process.env.RELEASE_VERSION,
  tracesSampleRate: parseFloat(process.env.SENTRY_TRACES_SAMPLE_RATE || '1.0'),
  profilesSampleRate: parseFloat(process.env.SENTRY_PROFILES_SAMPLE_RATE || '1.0'),
  enabled: process.env.SENTRY_ENABLED !== 'false',
});

async function bootstrap() {
  const logger = new Logger('CallService');

  // Create microservice with TCP transport
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.CALL_SVC_HOST || '127.0.0.1',
        port: parseInt(process.env.CALL_SVC_PORT || '4005', 10),
      },
    }
  );

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  await app.listen();
  logger.log(
    `🚀 Call Service is running on port ${
      process.env.CALL_SVC_PORT || '4005'
    }`
  );
}

bootstrap().catch((error) => {
  const logger = new Logger('CallService');
  Sentry.captureException(error);
  logger.error('Failed to start Call Service:', error);
  process.exit(1);
});
