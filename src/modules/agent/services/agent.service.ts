import { Inject, Injectable } from '@nestjs/common';

import {
  ConductoConflictException,
  ConductoNotFoundException,
} from 'src/common/exceptions/custom.exception';
import { PaginationParams } from 'src/common/pagination/pagination.params';
import { sanitizeString } from 'src/common/utils/sanitize-string';
import {
  ActionGroupServiceToken,
  IActionGroupService,
} from 'src/modules/action_groups/interfaces/action-group-service.interface';
import { ActionGroup } from 'src/modules/action_groups/interfaces/action-group.interface';

import { CreateAgentDto } from '../dto/create-agent.dto';
import { UpdateAgentDto } from '../dto/update-agent.dto';
import { AgentType } from '../enum/agent-type.enum';
import {
  BedrockAgentServiceToken,
  IBedrockAgentService,
} from '../interfaces/agent-bedrock.service.interface';
import { Agent } from '../interfaces/agent.interface';
import {
  AgentRepositoryToken,
  IAgentRepository,
} from '../interfaces/agent.repository.interface';
import { IAgentService } from '../interfaces/agent.service.interface';

@Injectable()
export class AgentService implements IAgentService {
  constructor(
    @Inject(AgentRepositoryToken) private readonly agentRepo: IAgentRepository,
    @Inject(ActionGroupServiceToken)
    private readonly actionGroupService: IActionGroupService,
    @Inject(BedrockAgentServiceToken)
    private readonly bedrockAgentService: IBedrockAgentService,
  ) {}

  async create(data: CreateAgentDto): Promise<Agent> {
    const existing = await this.agentRepo.findByName(data.name);
    if (existing) {
      throw new ConductoConflictException(
        `An agent with the name "${data.name}" already exists.`,
      );
    }

    const actionGroups = await Promise.all(
      (data.actionGroupIds ?? []).map((id) =>
        this.actionGroupService.findById(id),
      ),
    );
    const validActionGroups = actionGroups.filter(Boolean);

    if (data.type === AgentType.STATIC) {
      const { agentId, agentAliasId, aliasArn } =
        await this.bedrockAgentService.createBedrockAgent(
          data,
          validActionGroups,
        );

      const agentToCreate: Partial<Agent> = {
        ...data,
        type: data.type as AgentType,
        actionGroups: validActionGroups,
        agentId,
        agentAliasId,
        aliasArn,
      };

      return this.agentRepo.create(agentToCreate);
    } else {
      const agentToCreate: Partial<Agent> = {
        ...data,
        type: data.type as AgentType,
        actionGroups: validActionGroups,
      };
      return this.agentRepo.create(agentToCreate);
    }
  }

  async findAll(
    params: PaginationParams,
  ): Promise<{ items: Agent[]; total: number }> {
    return this.agentRepo.findAllPaginated(params);
  }

  async findById(id: string): Promise<Agent | null> {
    return this.agentRepo.findById(id);
  }

  async findByName(name: string): Promise<Agent | null> {
    return this.agentRepo.findByName(name);
  }

  async update(id: string, data: UpdateAgentDto): Promise<Agent | null> {
    const agent = await this.agentRepo.findById(id);
    if (!agent) return null;

    const sanitizedData = this.sanitizeUpdateData(data);

    if (sanitizedData.name && sanitizedData.name !== agent.name) {
      const existing = await this.agentRepo.findByName(sanitizedData.name);
      if (existing) {
        throw new ConductoConflictException(
          `An agent with the name "${sanitizedData.name}" already exists.`,
        );
      }
    }

    const validActionGroups = await this.getValidActionGroups(
      sanitizedData.actionGroupIds,
      agent.actionGroups,
    );
    const aliasInfo = await this.updateBedrockAgentIfStatic(
      agent,
      sanitizedData,
      validActionGroups,
    );

    return this.saveUpdatedAgent(
      agent,
      sanitizedData,
      validActionGroups,
      aliasInfo,
    );
  }

  async delete(id: string): Promise<Agent> {
    const existing = await this.agentRepo.findById(id);
    if (!existing) throw new ConductoNotFoundException('Agent not found');

    if (existing.type === AgentType.STATIC && existing.agentId) {
      await this.bedrockAgentService.deleteBedrockAgent(
        existing.agentId,
        existing.agentAliasId,
      );
    }

    await this.agentRepo.deleteById(id);
    return existing;
  }

  async findAllAgentsUsingActionGroup(actionGroupId: string): Promise<Agent[]> {
    return this.agentRepo.findByActionGroupId(actionGroupId);
  }

  async findAllAgentsUsingTool(toolId: string): Promise<Agent[]> {
    return this.agentRepo.findByToolId(toolId);
  }

  async updateAliasInfo(
    id: string,
    agentAliasId: string,
    aliasArn: string,
  ): Promise<void> {
    const agent = await this.findById(id);
    if (!agent) return;
    agent.agentAliasId = agentAliasId;
    agent.aliasArn = aliasArn;
    await this.agentRepo.save(agent);
  }

  private sanitizeUpdateData(data: UpdateAgentDto): UpdateAgentDto {
    return {
      ...data,
      name: data.name ? sanitizeString(data.name) : undefined,
    };
  }

  private async getValidActionGroups(
    actionGroupIds: string[] | undefined,
    existingActionGroups: ActionGroup[] | undefined,
  ): Promise<ActionGroup[]> {
    if (!actionGroupIds) return existingActionGroups || [];
    const actionGroups = await Promise.all(
      actionGroupIds.map((id) => this.actionGroupService.findById(id)),
    );
    return actionGroups.filter((ag): ag is ActionGroup => !!ag);
  }

  private async updateBedrockAgentIfStatic(
    agent: Agent,
    data: UpdateAgentDto,
    validActionGroups: ActionGroup[],
  ): Promise<{ agentAliasId: string; aliasArn: string } | undefined> {
    if (agent.type !== AgentType.STATIC || !agent.agentId) return undefined;
    return this.bedrockAgentService.updateBedrockAgent(
      agent.agentId,
      agent,
      data,
      validActionGroups,
    );
  }

  private async saveUpdatedAgent(
    agent: Agent,
    data: UpdateAgentDto,
    validActionGroups: ActionGroup[],
    aliasInfo?: { agentAliasId: string; aliasArn: string },
  ): Promise<Agent> {
    const { actionGroupIds, ...rest } = data;
    Object.assign(agent, {
      ...rest,
      actionGroups: validActionGroups,
      ...(aliasInfo && {
        agentAliasId: aliasInfo.agentAliasId,
        aliasArn: aliasInfo.aliasArn,
      }),
    });
    return this.agentRepo.save(agent);
  }
}
