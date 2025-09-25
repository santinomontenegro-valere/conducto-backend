//TODO: move helper function into seperate folders
import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  ConductoExternalServiceException,
  ConductoInternalException,
} from 'src/common/exceptions/custom.exception';

import { UpdateAgentDto } from '../dto/update-agent.dto';
import { AgentType } from '../enum/agent-type.enum';
import { EventType } from '../enum/event-type';
import { IdType } from '../enum/id-type';
import {
  ActionGroupDeletedEvent,
  ActionGroupUpdatedEvent,
  AgentSyncEvents,
  ToolDeletedEvent,
  ToolUpdatedEvent,
} from '../events/agent-sync.events';
import {
  BedrockAgentServiceToken,
  IBedrockAgentService,
} from '../interfaces/agent-bedrock.service.interface';
import { IAgentSyncListener } from '../interfaces/agent-sync-listener.service.interface';
import { Agent } from '../interfaces/agent.interface';
import {
  AgentServiceToken,
  IAgentService,
} from '../interfaces/agent.service.interface';

@Injectable()
export class AgentSyncListener implements IAgentSyncListener {
  private readonly syncQueue = new Map<string, Promise<void>>();

  constructor(
    @Inject(AgentServiceToken) private readonly agentService: IAgentService,
    @Inject(BedrockAgentServiceToken)
    private readonly bedrockAgentService: IBedrockAgentService,
  ) {}

  @OnEvent(AgentSyncEvents.ACTION_GROUP_UPDATED)
  async handleActionGroupUpdated(
    event: ActionGroupUpdatedEvent,
  ): Promise<void> {
    try {
      const agents = await this.agentService.findAllAgentsUsingActionGroup(
        event.actionGroupId,
      );
      await this.resyncAgents(agents, EventType.UPDATE);
    } catch (error) {
      throw new ConductoExternalServiceException(
        `Failed to sync agents after action group update: ${event.actionGroupId}. ${error.message}`,
      );
    }
  }

  @OnEvent(AgentSyncEvents.TOOL_UPDATED)
  async handleToolUpdated(event: ToolUpdatedEvent): Promise<void> {
    try {
      const agents = await this.agentService.findAllAgentsUsingTool(
        event.toolId,
      );
      await this.resyncAgents(agents, EventType.UPDATE);
    } catch (error) {
      throw new ConductoExternalServiceException(
        `Failed to sync agents after tool update: ${event.toolId}. ${error.message}`,
      );
    }
  }

  @OnEvent(AgentSyncEvents.ACTION_GROUP_DELETED)
  async handleActionGroupDeleted(
    event: ActionGroupDeletedEvent,
  ): Promise<void> {
    try {
      const agents = await this.agentService.findAllAgentsUsingActionGroup(
        event.actionGroupId,
      );
      await this.resyncAgents(
        agents,
        EventType.DELETE,
        event.actionGroupId,
        IdType.ACTION_GROUP,
      );
    } catch (error) {
      throw new ConductoExternalServiceException(
        `Failed to sync agents after action group deletion: ${event.actionGroupId}. ${error.message}`,
      );
    }
  }

  @OnEvent(AgentSyncEvents.TOOL_DELETED)
  async handleToolDeleted(event: ToolDeletedEvent): Promise<void> {
    try {
      const agents = await this.agentService.findAllAgentsUsingTool(
        event.toolId,
      );
      await this.resyncAgents(
        agents,
        EventType.DELETE,
        event.toolId,
        IdType.TOOL,
      );
    } catch (error) {
      throw new ConductoExternalServiceException(
        `Failed to sync agents after tool deletion: ${event.toolId}. ${error.message}`,
      );
    }
  }

  private async resyncAgents(
    agents: Agent[],
    type: EventType,
    excludedId?: string,
    idType?: IdType,
  ): Promise<void> {
    if (agents.length === 0) return;

    for (const agent of agents) {
      if (agent.type === AgentType.STATIC && agent.agentId) {
        await this.syncSingleAgent(agent, type, excludedId, idType);
      }
    }
  }

  private async syncSingleAgent(
    agent: Agent,
    type: EventType,
    excludedId?: string,
    idType?: IdType,
  ): Promise<void> {
    const agentId = agent.agentId;
    if (!agentId) return;

    if (this.syncQueue.has(agentId)) {
      await this.syncQueue.get(agentId);
      return;
    }

    const syncPromise = this.performAgentSync(agent, type, excludedId, idType);
    this.syncQueue.set(agentId, syncPromise);

    try {
      await syncPromise;
    } finally {
      this.syncQueue.delete(agentId);
    }
  }

  private async performAgentSync(
    agent: Agent,
    type: EventType,
    excludedId?: string,
    idType?: IdType,
  ): Promise<void> {
    if (!agent.agentId) return;

    const refreshedAgent = await this.getRefreshedAgent(agent.id);
    const filteredActionGroups = this.filterActionGroups(
      refreshedAgent.actionGroups || [],
      type,
      excludedId,
      idType,
    );
    const aliasInfo = await this.updateBedrockAgent(
      refreshedAgent,
      filteredActionGroups,
    );
    await this.agentService.updateAliasInfo(
      refreshedAgent.id,
      aliasInfo.agentAliasId,
      aliasInfo.aliasArn,
    );
  }

  private async getRefreshedAgent(agentId: string): Promise<Agent> {
    const refreshedAgent = await this.agentService.findById(agentId);
    if (!refreshedAgent) {
      throw new ConductoInternalException(
        `Agent not found during sync: ${agentId}`,
      );
    }
    return refreshedAgent;
  }

  private filterActionGroups(
    actionGroups: Agent['actionGroups'],
    type: EventType,
    excludedId?: string,
    idType?: IdType,
  ): Agent['actionGroups'] {
    if (type !== EventType.DELETE || !excludedId) {
      return actionGroups;
    }

    if (idType === IdType.ACTION_GROUP) {
      return actionGroups.filter((ag) => ag.id !== excludedId);
    }
    if (idType === IdType.TOOL) {
      return actionGroups.filter(
        (ag) => !ag.tools?.some((tool) => tool.id === excludedId),
      );
    }
    return actionGroups;
  }

  private async updateBedrockAgent(
    agent: Agent,
    actionGroups: Agent['actionGroups'],
  ): Promise<{ agentAliasId: string; aliasArn: string }> {
    try {
      const updateDto: UpdateAgentDto = {
        name: agent.name,
        description: agent.description,
        foundationModel: agent.foundationModel,
        promptInstructions: agent.promptInstructions,
        actionGroupIds: actionGroups.map((ag) => ag.id),
      };
      return this.bedrockAgentService.updateBedrockAgent(
        agent.agentId!,
        agent,
        updateDto,
        actionGroups,
      );
    } catch (error) {
      this.handleSyncError(agent.agentId!, error);
    }
  }

  private handleSyncError(agentId: string, error: any): never {
    if (
      error instanceof ConductoInternalException ||
      error instanceof ConductoExternalServiceException
    ) {
      throw error;
    }
    throw new ConductoExternalServiceException(
      `Failed to sync agent ${agentId} with Bedrock: ${error.message}`,
    );
  }
}
