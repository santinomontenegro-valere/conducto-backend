import {
    MiddlewareConsumer,
    Module,
    NestModule,
    RequestMethod,
} from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter/dist/event-emitter.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypedConfigModule, dotenvLoader } from 'nest-typed-config';
import { WinstonModule } from 'nest-winston';

import { RootConfig, TypeOrmConfig } from 'src/common/config/env.validation';
import { GlobalExceptionFilter } from 'src/common/exceptions/exception.filter';
import { LoggerMiddleware } from 'src/common/middlewares/logger.middleware';
import { TypeOrmOptions } from 'src/common/providers/typeorm.provider';
import { WinstonOptions } from 'src/common/providers/winston.provider';

import { ActionGroupModule } from '../action_groups/action-group.module';
import { AgentsModule } from '../agent/agent.module';
import { AgentInvocationModule } from '../invocation/invocation.module';
import { ToolModule } from '../tools/tool.module';
import { WorkflowsModule } from '../workflows/workflow.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // Environment variables
    TypedConfigModule.forRoot({
      schema: RootConfig,
      load: dotenvLoader({ separator: '_' }),
    }),

    // Logging
    WinstonModule.forRootAsync({
      useClass: WinstonOptions,
    }),

    // TypeORM
    TypeOrmModule.forRootAsync({
      imports: [TypedConfigModule],
      inject: [TypeOrmConfig],
      useClass: TypeOrmOptions,
    }),

    // Event Emitter
    EventEmitterModule.forRoot(),

    // Modules
    AgentsModule,
    ToolModule,
    ActionGroupModule,
    AgentInvocationModule,
    WorkflowsModule,
  ],

  controllers: [AppController],
  providers: [
    AppService,

    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(LoggerMiddleware)
      .exclude('/')
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
