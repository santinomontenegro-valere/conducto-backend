import {
  AgentStatus,
  AssociateAgentCollaboratorCommand,
  BedrockAgentClient,
  CreateAgentActionGroupCommand,
  CreateAgentAliasCommand,
  CreateAgentCommand,
  DeleteAgentActionGroupCommand,
  DeleteAgentAliasCommand,
  DeleteAgentCommand,
  GetAgentAliasCommand,
  GetAgentCommand,
  ListAgentActionGroupsCommand,
  PrepareAgentCommand,
  UpdateAgentAliasCommand,
  UpdateAgentCommand,
} from '@aws-sdk/client-bedrock-agent';
import { Inject, Injectable } from '@nestjs/common';

import { RootConfig } from 'src/common/config/env.validation';
import { ConductoInternalException } from 'src/common/exceptions/custom.exception';
import { sanitizeString } from 'src/common/utils/sanitize-string';
import { ActionGroup } from 'src/modules/action_groups/interfaces/action-group.interface';
import { BedrockAgentClientToken } from 'src/modules/bedrock/bedrock-agent-client';
import { flattenInstruction } from 'src/modules/invocation/utils/flatten-instruction';

import { CreateAgentDto } from '../dto/create-agent.dto';
import { UpdateAgentDto } from '../dto/update-agent.dto';
import { IBedrockAgentService } from '../interfaces/agent-bedrock.service.interface';
import { Agent } from '../interfaces/agent.interface';
import { generateCollaborationInstruction } from '../utils/collaboration-instruction';

@Injectable()
export class BedrockAgentService implements IBedrockAgentService {
  constructor(
    @Inject(BedrockAgentClientToken)
    private readonly bedrockControlClient: BedrockAgentClient,
    private readonly rootConfig: RootConfig,
  ) {}

  //TODO : move creation to backgournd, move helper functions to seperate folders
  async createBedrockAgent(
    data: CreateAgentDto,
    validActionGroups: ActionGroup[],
  ): Promise<{ agentId: string; agentAliasId: string; aliasArn: string }> {
    const bedrockAgentName = sanitizeString(data.name);

    console.log('BedrockAgentService.createBedrockAgent - Creating regular agent with foundation model:', data.foundationModel);

    const createAgentResponse = await this.bedrockControlClient.send(
      new CreateAgentCommand({
        agentName: bedrockAgentName,
        description: data.description,
        foundationModel: data.foundationModel,
        instruction: flattenInstruction(
          data.promptInstructions,
          this.rootConfig.AGENT.INSTRUCTIONMIN,
          this.rootConfig.AGENT.INSTRUCTIONMAX,
        ),
        idleSessionTTLInSeconds: this.rootConfig.AGENT.IDLETTL,
        agentResourceRoleArn: this.rootConfig.AGENT.ROLEARN,
      }),
    );

    console.log('BedrockAgentService.createBedrockAgent - Created agent response:', {
      agentId: createAgentResponse.agent.agentId,
      foundationModel: createAgentResponse.agent.foundationModel
    });

    const agentId = createAgentResponse.agent.agentId;

    await this.waitForAgentCreation(agentId);
    await this.createActionGroups(agentId, validActionGroups);
    await this.prepareAgent(agentId);

    const { agentAliasId, aliasArn } = await this.handleAlias(
      agentId,
      undefined,
      bedrockAgentName,
      data.description,
    );

    return { agentId, agentAliasId, aliasArn };
  }

  async updateBedrockAgent(
    agentId: string,
    currentAgent: Agent,
    updateData: UpdateAgentDto,
    validActionGroups: ActionGroup[],
  ): Promise<{ agentAliasId: string; aliasArn: string }> {
    const completeAgentData = this.buildCompleteAgentData(
      currentAgent,
      updateData,
    );

    await this.bedrockControlClient.send(
      new UpdateAgentCommand({
        agentId,
        agentName: sanitizeString(completeAgentData.agentName),
        description: completeAgentData.description,
        foundationModel: completeAgentData.foundationModel,
        instruction: completeAgentData.instruction,
        idleSessionTTLInSeconds: completeAgentData.idleSessionTTLInSeconds,
        agentResourceRoleArn: completeAgentData.agentResourceRoleArn,
      }),
    );

    await this.handleActionGroupUpdates(agentId, updateData, validActionGroups);
    await this.prepareAgent(agentId);

    return this.handleAlias(
      agentId,
      currentAgent.agentAliasId,
      completeAgentData.agentName,
      completeAgentData.description,
    );
  }

  private async handleAlias(
    agentId: string,
    existingAgentAliasId: string | undefined,
    agentName: string,
    description: string | undefined,
  ): Promise<{ agentAliasId: string; aliasArn: string }> {
    let agentAliasId = existingAgentAliasId;
    let aliasArn: string;

    if (agentAliasId) {
      await this.bedrockControlClient.send(
        new UpdateAgentAliasCommand({
          agentId,
          agentAliasId,
          agentAliasName: sanitizeString(agentName),
          description,
        }),
      );

      const getAliasResponse = await this.bedrockControlClient.send(
        new GetAgentAliasCommand({ agentId, agentAliasId }),
      );
      aliasArn = getAliasResponse.agentAlias.agentAliasArn;
    } else {
      const createAliasResponse = await this.bedrockControlClient.send(
        new CreateAgentAliasCommand({
          agentId,
          agentAliasName: agentName,
          description,
        }),
      );

      agentAliasId = createAliasResponse.agentAlias.agentAliasId;
      aliasArn = createAliasResponse.agentAlias.agentAliasArn;
    }

    return { agentAliasId, aliasArn };
  }

  private async handleActionGroupUpdates(
    agentId: string,
    updateData: UpdateAgentDto,
    validActionGroups: ActionGroup[],
  ): Promise<void> {
    if (
      updateData.actionGroupIds !== undefined ||
      validActionGroups.length > 0
    ) {
      await this.updateActionGroups(agentId, validActionGroups);
    }
  }

  private async updateActionGroups(
    agentId: string,
    newActionGroups: ActionGroup[],
  ): Promise<void> {
    await this.deleteCurrentActionGroups(agentId);
    await this.createActionGroups(agentId, newActionGroups);
  }

  private async deleteCurrentActionGroups(agentId: string): Promise<void> {
    const currentActionGroupsResponse = await this.bedrockControlClient.send(
      new ListAgentActionGroupsCommand({
        agentId,
        agentVersion: 'DRAFT',
      }),
    );

    const currentActionGroups =
      currentActionGroupsResponse.actionGroupSummaries ?? [];

    for (const actionGroup of currentActionGroups) {
      await this.bedrockControlClient.send(
        new DeleteAgentActionGroupCommand({
          agentId,
          agentVersion: 'DRAFT',
          actionGroupId: actionGroup.actionGroupId,
          skipResourceInUseCheck: true,
        }),
      );
    }
  }

  async deleteBedrockAgent(
    agentId: string,
    agentAliasId?: string,
  ): Promise<void> {
    if (agentAliasId) {
      await this.bedrockControlClient.send(
        new DeleteAgentAliasCommand({
          agentId,
          agentAliasId,
        }),
      );
    }

    await this.bedrockControlClient.send(
      new DeleteAgentCommand({
        agentId,
        skipResourceInUseCheck: true,
      }),
    );
  }

  private async prepareAgent(agentId: string): Promise<void> {
    const prepareAgentResponse = await this.bedrockControlClient.send(
      new PrepareAgentCommand({ agentId }),
    );

    let prepareStatus = prepareAgentResponse.agentStatus;
    while (prepareStatus !== AgentStatus.PREPARED) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const getAgentResponse = await this.bedrockControlClient.send(
        new GetAgentCommand({ agentId }),
      );
      prepareStatus = getAgentResponse.agent.agentStatus;
      if (prepareStatus === AgentStatus.FAILED) {
        throw new ConductoInternalException(
          'Agent preparation failed in Bedrock.',
        );
      }
    }
  }

  private async waitForAgentCreation(agentId: string): Promise<void> {
    let agentStatus: AgentStatus = AgentStatus.CREATING;
    while (agentStatus === AgentStatus.CREATING) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const getAgentResponse = await this.bedrockControlClient.send(
        new GetAgentCommand({ agentId }),
      );
      agentStatus = getAgentResponse.agent.agentStatus as AgentStatus;
      if (agentStatus === AgentStatus.FAILED) {
        throw new ConductoInternalException(
          'Agent creation failed in Bedrock.',
        );
      }
    }
  }

  private async createActionGroups(
    agentId: string,
    validActionGroups: ActionGroup[],
  ): Promise<void> {
    for (const ag of validActionGroups) {
      await this.processActionGroupTools(agentId, ag);
    }
  }

  private async processActionGroupTools(
    agentId: string,
    ag: ActionGroup,
  ): Promise<void> {
    if (!ag.tools?.length) return;

    for (const tool of ag.tools) {
      const actionGroupName = `${ag.actionGroupName}-${tool.name}`.substring(
        0,
        60,
      );
      await this.bedrockControlClient.send(
        new CreateAgentActionGroupCommand({
          agentId,
          agentVersion: 'DRAFT',
          actionGroupName,
          description: tool.name,
          actionGroupExecutor: { lambda: tool.lambdaArn },
          apiSchema: {
            payload: JSON.stringify(ag.functionSchema),
          },
        }),
      );
    }
  }

  private buildCompleteAgentData(
    currentAgent: Agent,
    updateData: UpdateAgentDto,
  ): {
    agentName: string;
    description: string | undefined;
    foundationModel: string;
    instruction: string;
    idleSessionTTLInSeconds: number;
    agentResourceRoleArn: string;
  } {
    return {
      agentName: updateData.name ?? currentAgent.name,
      description: updateData.description ?? currentAgent.description,
      foundationModel:
        updateData.foundationModel ?? currentAgent.foundationModel,
      instruction: flattenInstruction(
        updateData.promptInstructions ?? currentAgent.promptInstructions,
        this.rootConfig.AGENT.INSTRUCTIONMIN,
        this.rootConfig.AGENT.INSTRUCTIONMAX,
      ),
      idleSessionTTLInSeconds: this.rootConfig.AGENT.IDLETTL,
      agentResourceRoleArn: this.rootConfig.AGENT.ROLEARN,
    };
  }

  async createSupervisorAgent(
    data: CreateAgentDto,
    collaboratorAgents: Agent[],
  ): Promise<{ agentId: string; agentAliasId: string; aliasArn: string }> {
    const bedrockAgentName = sanitizeString(data.name);

    console.log('BedrockAgentService.createSupervisorAgent - Creating supervisor agent with foundation model:', data.foundationModel);

    const createAgentResponse = await this.bedrockControlClient.send(
      new CreateAgentCommand({
        agentName: bedrockAgentName,
        description: data.description,
        foundationModel: data.foundationModel,
        instruction: flattenInstruction(
          data.promptInstructions,
          this.rootConfig.AGENT.INSTRUCTIONMIN,
          this.rootConfig.AGENT.INSTRUCTIONMAX,
        ),
        idleSessionTTLInSeconds: this.rootConfig.AGENT.IDLETTL,
        agentResourceRoleArn: this.rootConfig.AGENT.ROLEARN,
        agentCollaboration: 'SUPERVISOR',
      }),
    );

    console.log('BedrockAgentService.createSupervisorAgent - Created agent response:', {
      agentId: createAgentResponse.agent.agentId,
      foundationModel: createAgentResponse.agent.foundationModel
    });

    const agentId = createAgentResponse.agent.agentId;
    await this.waitForAgentCreation(agentId);
    await this.associateCollaborators(agentId, collaboratorAgents);
    await this.prepareAgent(agentId);
    const { agentAliasId, aliasArn } = await this.handleAlias(
      agentId,
      undefined,
      bedrockAgentName,
      data.description,
    );

    return { agentId, agentAliasId, aliasArn };
  }

  private async associateCollaborators(
    agentId: string,
    collaboratorAgents: Agent[],
  ): Promise<void> {
    console.log('BedrockAgentService.associateCollaborators - Starting association for agentId:', agentId);
    console.log('BedrockAgentService.associateCollaborators - Collaborator agents:', JSON.stringify(collaboratorAgents.map(agent => ({
      id: agent.id,
      name: agent.name,
      aliasArn: agent.aliasArn,
      agentId: agent.agentId
    })), null, 2));

    if (collaboratorAgents.length > 0) {
      const associationPromises = collaboratorAgents.map((collaborator, index) => {
        console.log(`BedrockAgentService.associateCollaborators - Processing collaborator ${index + 1}:`, {
          name: collaborator.name,
          aliasArn: collaborator.aliasArn,
          agentId: collaborator.agentId
        });

        if (!collaborator.aliasArn) {
          console.error(`BedrockAgentService.associateCollaborators - Missing aliasArn for collaborator:`, collaborator.name);
          throw new ConductoInternalException(
            `Collaborator agent ${collaborator.name} must have an alias ARN to be associated`,
          );
        }

        return this.bedrockControlClient.send(
          new AssociateAgentCollaboratorCommand({
            agentId,
            agentVersion: 'DRAFT',
            agentDescriptor: {
              aliasArn: collaborator.aliasArn,
            },
            collaboratorName: sanitizeString(collaborator.name),
            collaborationInstruction:
              generateCollaborationInstruction(collaborator),
            relayConversationHistory: 'TO_COLLABORATOR',
          }),
        );
      });

      const results = await Promise.allSettled(associationPromises);
      console.log('BedrockAgentService.associateCollaborators - Association results:', results.map((result, index) => ({
        index: index + 1,
        status: result.status,
        reason: result.status === 'rejected' ? result.reason?.message : 'success'
      })));

      for (const result of results) {
        if (result.status === 'rejected') {
          console.error('BedrockAgentService.associateCollaborators - Association failed:', result.reason);
          throw new ConductoInternalException(
            `Failed to associate a collaborator agent: ${result.reason?.message || 'Unknown error'}`,
          );
        }
      }
    }
  }
}
