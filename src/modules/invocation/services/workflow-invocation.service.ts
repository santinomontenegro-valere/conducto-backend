import { Inject, Injectable } from '@nestjs/common';

import { ConductoNotFoundException } from 'src/common/exceptions/custom.exception';

import {
    IWorkflowService,
    WorkflowServiceToken,
} from '../../workflows/interfaces/workflow.service.interface';
import {
    AgentInvocationServiceToken,
    IAgentInvocationService,
} from '../interfaces/agent-invocation.service.interface';
import { IWorkflowInvocationService } from '../interfaces/workflow-invocation.service.interface';

@Injectable()
export class WorkflowInvocationService implements IWorkflowInvocationService {
  constructor(
    @Inject(WorkflowServiceToken)
    private readonly workflowService: IWorkflowService,
    @Inject(AgentInvocationServiceToken)
    private readonly agentInvocationService: IAgentInvocationService,
  ) {}

  async invokeWorkflow(
    workflowId: string,
    userInput: string,
    enableTrace: boolean = false,
    sessionId?: string,
  ): Promise<any> {
    const workflow = await this.workflowService.findById(workflowId);
    if (!workflow) {
      throw new ConductoNotFoundException(
        `Workflow with ID ${workflowId} not found.`,
      );
    }

    return this.agentInvocationService.invokeHostedAgent(
      workflow.agentId!,
      userInput,
      enableTrace,
      sessionId,
    );
  }
}
