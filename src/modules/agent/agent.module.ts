import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ActionGroupModule } from '../action_groups/action-group.module';
import { BedrockModule } from '../bedrock/bedrock.module';
import { AgentsController } from './controller/agent.controller';
import { AgentEntity } from './entities/agent.entity';
import { BedrockAgentServiceToken } from './interfaces/agent-bedrock.service.interface';
import { AgentSyncListenerToken } from './interfaces/agent-sync-listener.service.interface';
import { AgentRepositoryToken } from './interfaces/agent.repository.interface';
import { AgentServiceToken } from './interfaces/agent.service.interface';
import { AgentRepository } from './repositories/agent.repository';
import { BedrockAgentService } from './services/agent-bedrock.service';
import { AgentSyncListener } from './services/agent-sync-listener.service';
import { AgentService } from './services/agent.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AgentEntity]),
    ActionGroupModule,
    BedrockModule,
  ],
  controllers: [AgentsController],
  providers: [
    {
      provide: AgentRepositoryToken,
      useClass: AgentRepository,
    },
    {
      provide: AgentServiceToken,
      useClass: AgentService,
    },
    {
      provide: BedrockAgentServiceToken,
      useClass: BedrockAgentService,
    },
    {
      provide: AgentSyncListenerToken,
      useClass: AgentSyncListener,
    },
  ],
  exports: [
    AgentServiceToken,
    AgentSyncListenerToken,
    BedrockAgentServiceToken,
  ],
})
export class AgentsModule {}
