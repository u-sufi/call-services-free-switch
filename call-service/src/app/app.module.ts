import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EslModule } from '../esl/esl.module';
import { FsModule } from '../fs/fs.module';
import { CdrModule } from '../cdr/cdr.module';
import { ContactModule } from '../contact/contact.module';
import { AgentModule } from '../agent/agent.module';
import { JobModule } from '../job/job.module';
import { StorageModule } from '@ahk-enterprise/integrations';
import { resolve } from 'path';

const SERVICE_ROOT = resolve(__dirname, '../..');
const SERVICE_ENV_PATH = resolve(SERVICE_ROOT, '.env');
const PROJECT_ROOT_ENV_PATH = resolve(SERVICE_ROOT, '../..');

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
      envFilePath: [SERVICE_ENV_PATH, `${PROJECT_ROOT_ENV_PATH}/.env`],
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
        database: process.env.DB_NAME || 'ahk',
        dialectOptions: process.env.DB_SSL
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
    StorageModule.forRootAsync({
      useFactory: (configService: ConfigService) => {
        const connectionString = configService.get<string>(
          'AZURE_STORAGE_CONNECTION_STRING'
        );
        const accountName = configService.get<string>(
          'AZURE_STORAGE_ACCOUNT_NAME'
        );
        const accountKey = configService.get<string>(
          'AZURE_STORAGE_ACCOUNT_KEY'
        );
        const defaultContainer =
          configService.get<string>('AZURE_STORAGE_DEFAULT_CONTAINER') ||
          'call-recordings';

        // Only pass connectionString OR account credentials, not both
        return {
          provider: 'azure' as const,
          azure: connectionString
            ? {
                connectionString: connectionString,
                defaultContainer: defaultContainer,
              }
            : {
                accountName: accountName,
                accountKey: accountKey,
                defaultContainer: defaultContainer,
              },
        };
      },
      inject: [ConfigService],
    }),
    EslModule,
    FsModule,
    CdrModule,
    ContactModule,
    AgentModule,
    JobModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
