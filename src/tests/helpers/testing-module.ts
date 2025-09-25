import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntityClassOrSchema } from '@nestjs/typeorm/dist/interfaces/entity-class-or-schema.type';
import { TypedConfigModule, dotenvLoader } from 'nest-typed-config';
import { WinstonModule } from 'nest-winston';
import { getMetadataArgsStorage } from 'typeorm';

import { RootConfig, TypeOrmConfig } from 'src/common/config/env.validation';
import { GlobalExceptionFilter } from 'src/common/exceptions/exception.filter';
import { TypeOrmOptions } from 'src/common/providers/typeorm.provider';
import { WinstonOptions } from 'src/common/providers/winston.provider';
import { AppModule } from 'src/modules/app/app.module';
import { EmailProviderToken } from 'src/modules/sendgrid/interface/email-provider.interface';

/**
 * Creates a testing module that mimics the whole app.
 *
 * Mocks modules:
 *   - TypedConfigModule: to use a test environment file
 *   - TypeOrmModule: to use a test database
 * Mocks providers:
 *   - EmailProviderToken: to mock the email provider
 *   - GlobalExceptionFilter: to mock the exception filter
 *
 * @returns Nest application and testing module
 */
export async function getTestingModule(): Promise<{
  app: INestApplication;
  moduleFixture: TestingModule;
}> {
  // get all defined typeorm entities
  const entities: EntityClassOrSchema[] = getMetadataArgsStorage().tables.map(
    (table) => table.target as EntityClassOrSchema,
  );

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [
      AppModule,

      TypedConfigModule.forRoot({
        schema: RootConfig,
        load: dotenvLoader({
          separator: '_',
          envFilePath: ['.env.test'],
          ignoreEnvVars: true,
        }),
      }),
      TypeOrmModule.forRootAsync({
        imports: [TypedConfigModule],
        inject: [TypeOrmConfig],
        useClass: TypeOrmOptions,
      }),
      TypeOrmModule.forFeature(entities),
      WinstonModule.forRootAsync({
        useClass: WinstonOptions,
      }),
    ],
  })
    .overrideProvider(EmailProviderToken)
    .useValue({
      sendEmail: jest.fn(),
    })
    .overrideFilter(GlobalExceptionFilter)
    .useValue({
      catch: jest.fn(),
    })
    .compile();
  const app = moduleFixture.createNestApplication();
  await app.init();

  return { app, moduleFixture };
}
