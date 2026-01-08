import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ValidationPipe, Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('CallService');

  // Create HTTP application
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  // Set global prefix
  app.setGlobalPrefix('api', {
    exclude: ['health', 'fs/*'],
  });

  const port = parseInt(process.env.PORT || '4006', 10);
  await app.listen(port);
  
  logger.log(`🚀 Call Service is running on http://localhost:${port}`);
  logger.log(`📡 FreeSWITCH endpoints available at http://localhost:${port}/api/v1/call/fs/*`);
  logger.log(`🔌 API endpoints available at http://localhost:${port}/api/*`);
}

bootstrap().catch((error) => {
  const logger = new Logger('CallService');
  logger.error('Failed to start Call Service:', error);
  process.exit(1);
});
