import { Inject, Injectable } from '@nestjs/common';

import { PaginationParams } from 'src/common/pagination/pagination.params';
import { AgentType } from 'src/modules/agent/enum/agent-type.enum';
import {
    BedrockAgentServiceToken,
    IBedrockAgentService,
} from 'src/modules/agent/interfaces/agent-bedrock.service.interface';
import {
    AgentServiceToken,
    IAgentService,
} from 'src/modules/agent/interfaces/agent.service.interface';

import { CreateWorkflowDto } from '../dto/create-workflow.dto';
import { Workflow } from '../interfaces/workflow.interface';
import {
    IWorkflowRepository,
    WorkflowRepositoryToken,
} from '../interfaces/workflow.repository.interface';
import { IWorkflowService } from '../interfaces/workflow.service.interface';

@Injectable()
export class WorkflowService implements IWorkflowService {
  constructor(
    @Inject(WorkflowRepositoryToken)
    private readonly workflowRepository: IWorkflowRepository,
    @Inject(AgentServiceToken)
    private readonly agentService: IAgentService,
    @Inject(BedrockAgentServiceToken)
    private readonly bedrockAgentService: IBedrockAgentService,
  ) {}

  async create(data: CreateWorkflowDto): Promise<Workflow> {
    const collaboratorAgents = await Promise.all(
      data.agentIds.map((id) => this.agentService.findById(id)),
    );

    console.log('WorkflowService.create - Found collaborator agents:', JSON.stringify(collaboratorAgents.map(agent => ({
      id: agent.id,
      name: agent.name,
      aliasArn: agent.aliasArn,
      agentId: agent.agentId
    })), null, 2));

    const { agentId, agentAliasId, aliasArn } =
      await this.bedrockAgentService.createSupervisorAgent(
        {
          name: data.name,
          description:
            data.description || 'Supervisor agent for workflow ' + data.name,
          foundationModel: data.foundationModel,
          promptInstructions: data.orchestrationInstructions,
          type: AgentType.STATIC,
          capabilities: [],
        },
        collaboratorAgents,
      );

    const newWorkflow = await this.workflowRepository.create({
      ...data,
      agentId,
      agentAliasId,
      aliasArn,
    });

    return newWorkflow;
  }

  async findAll(
    params: PaginationParams,
  ): Promise<{ items: Workflow[]; total: number }> {
    return this.workflowRepository.findAllPaginated(params);
  }

  async findById(id: string): Promise<Workflow | null> {
    return this.workflowRepository.findById(id);
  }

  async delete(id: string): Promise<Workflow> {
    const workflow = await this.findById(id);
    if (!workflow) {
      throw new Error('Workflow not found.');
    }

    if (workflow.agentId) {
      await this.bedrockAgentService.deleteBedrockAgent(
        workflow.agentId,
        workflow.agentAliasId,
      );
    }
    await this.workflowRepository.deleteById(id);
    return workflow;
  }

  async findAllWorkflowsUsingAgent(agentId: string): Promise<Workflow[]> {
    return this.workflowRepository.findByAgentId(agentId);
  }
}
