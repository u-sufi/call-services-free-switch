import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from '../auth/auth.module';
import { ProjectModule } from '../project/project.module';
import { EslModule } from '../esl/esl.module';
import { FsModule } from '../fs/fs.module';
import { CdrModule } from '../cdr/cdr.module';
import { ContactModule } from '../contact/contact.module';
import { AgentModule } from '../agent/agent.module';

function buildSslOptions() {
  if (!process.env.DB_SSL) return undefined;

  const ca = process.env.POSTGRES_CA || undefined;
  const rejectUnauthorized =
    process.env.POSTGRES_SSL_REJECT_UNAUTHORIZED !== '0';

  return {
    require: true,
    rejectUnauthorized,
    ca,
  };
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      expandVariables: true,
      ignoreEnvFile: false,
    }),
    SequelizeModule.forRootAsync({
      useFactory: () => ({
        dialect: 'postgres',
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT ?? '5432', 10),
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASS || 'postgres',
        database: process.env.DB_NAME || 'call_service',
        dialectOptions: process.env.DB_SSL === 'true'
          ? {
              ssl: buildSslOptions(),
              keepAlive: true,
            }
          : undefined,
        pool: {
          max: parseInt(process.env.DB_POOL_MAX ?? '10', 10),
          min: parseInt(process.env.DB_POOL_MIN ?? '1', 10),
          idle: parseInt(process.env.DB_POOL_IDLE_MS ?? '10000', 10),
          acquire: parseInt(process.env.DB_POOL_ACQUIRE_MS ?? '30000', 10),
        },
        define: {
          timestamps: true,
        },
        autoLoadModels: true,
        synchronize: false,
        logging: false,
      }),
    }),
    AuthModule,
    ProjectModule,
    EslModule,
    FsModule,
    CdrModule,
    ContactModule,
    AgentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
