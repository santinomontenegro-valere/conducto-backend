import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TypedEventEmitterModule } from '../event-emitter/event-emitter.module';
import { ToolController } from './controller/tool.controller';
import { ToolEntity } from './entities/tool.entity';
import { ToolRepositoryToken } from './interfaces/tool-repository.interface';
import { ToolServiceToken } from './interfaces/tool-service.interface';
import { ToolRepository } from './repositories/tool.repository';
import { ToolService } from './services/tool.service';

@Module({
  imports: [TypeOrmModule.forFeature([ToolEntity]), TypedEventEmitterModule],
  controllers: [ToolController],
  providers: [
    {
      provide: ToolRepositoryToken,
      useClass: ToolRepository,
    },
    {
      provide: ToolServiceToken,
      useClass: ToolService,
    },
  ],
  exports: [ToolServiceToken, ToolRepositoryToken],
})
export class ToolModule {}
