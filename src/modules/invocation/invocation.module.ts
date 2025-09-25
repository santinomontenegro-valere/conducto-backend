import { Module } from '@nestjs/common';

import { AgentsModule } from '../agent/agent.module';
import { BedrockModule } from '../bedrock/bedrock.module';
import { WorkflowsModule } from '../workflows/workflow.module';
import { AgentInvocationServiceToken } from './interfaces/agent-invocation.service.interface';
import { WorkflowInvocationServiceToken } from './interfaces/workflow-invocation.service.interface';
import { AgentInvocationController } from './invocation.controller';
import { AgentInvocationService } from './services/agent-invocation.service';
import { WorkflowInvocationService } from './services/workflow-invocation.service';

@Module({
  imports: [AgentsModule, BedrockModule, WorkflowsModule],
  controllers: [AgentInvocationController],
  providers: [
    {
      provide: AgentInvocationServiceToken,
      useClass: AgentInvocationService,
    },
    {
      provide: WorkflowInvocationServiceToken,
      useClass: WorkflowInvocationService,
    },
  ],
  exports: [AgentInvocationServiceToken, WorkflowInvocationServiceToken],
})
export class AgentInvocationModule {}
