import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AgentsModule } from '../agent/agent.module';
import { WorkflowEntity } from './entities/workflow.entity';
import { WorkflowRepositoryToken } from './interfaces/workflow.repository.interface';
import { WorkflowServiceToken } from './interfaces/workflow.service.interface';
import { WorkflowRepository } from './repositories/workflow.repository';
import { WorkflowService } from './services/workflow.service';
import { WorkflowsController } from './workflow.controller';

@Module({
  imports: [TypeOrmModule.forFeature([WorkflowEntity]), AgentsModule],
  controllers: [WorkflowsController],
  providers: [
    {
      provide: WorkflowServiceToken,
      useClass: WorkflowService,
    },
    {
      provide: WorkflowRepositoryToken,
      useClass: WorkflowRepository,
    },
  ],
  exports: [WorkflowServiceToken],
})
export class WorkflowsModule {}
