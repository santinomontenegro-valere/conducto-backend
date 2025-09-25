import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TypedEventEmitterModule } from '../event-emitter/event-emitter.module';
import { ToolModule } from '../tools/tool.module';
import { ActionGroupController } from './controllers/action-group.controller';
import { ActionGroupEntity } from './entities/action-group.entity';
import { ActionGroupRepositoryToken } from './interfaces/action-group-repository.interface';
import { ActionGroupServiceToken } from './interfaces/action-group-service.interface';
import { ActionGroupRepository } from './repositories/action-group.repository';
import { ActionGroupService } from './services/action-group.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ActionGroupEntity]),
    ToolModule,
    TypedEventEmitterModule,
  ],
  controllers: [ActionGroupController],
  providers: [
    {
      provide: ActionGroupRepositoryToken,
      useClass: ActionGroupRepository,
    },
    {
      provide: ActionGroupServiceToken,
      useClass: ActionGroupService,
    },
  ],
  exports: [ActionGroupRepositoryToken, ActionGroupServiceToken],
})
export class ActionGroupModule {}
