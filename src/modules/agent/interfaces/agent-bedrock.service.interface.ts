import { ActionGroup } from 'src/modules/action_groups/interfaces/action-group.interface';

import { CreateAgentDto } from '../dto/create-agent.dto';
import { UpdateAgentDto } from '../dto/update-agent.dto';
import { Agent } from './agent.interface';

/**
 * Service interface for managing Bedrock-hosted Agent operations.
 */
export interface IBedrockAgentService {
  /**
   * Creates a new Bedrock-hosted agent and prepares it for use.
   * This includes:
   * - Creating the agent in Bedrock
   * - Attaching action groups and their tools
   * - Creating an alias for agent collaboration
   * - Preparing the agent for invocation
   *
   * @param data - The DTO containing agent creation details.
   * @param validActionGroups - The action groups associated with the agent, already validated.
   * @returns An object containing the Bedrock-assigned agent ID, alias ID, and alias ARN.
   */
  createBedrockAgent(
    data: CreateAgentDto,
    validActionGroups: ActionGroup[],
  ): Promise<{ agentId: string; agentAliasId: string; aliasArn: string }>;

  /**
   * Creates a new Bedrock-hosted supervisor agent and associates collaborator agents with it.
   * This includes:
   * - Creating the supervisor agent in Bedrock
   * - Associating collaborator agents using their ARNs
   * - Creating an alias for the supervisor agent
   * - Preparing the supervisor agent for invocation
   *
   * @param data - The DTO containing the supervisor agent creation details.
   * @param collaboratorAgents - A list of collaborator agents to be managed by the supervisor.
   * @returns An object containing the Bedrock-assigned agent ID, alias ID, and alias ARN.
   */
  createSupervisorAgent(
    data: CreateAgentDto,
    collaboratorAgents: Agent[],
  ): Promise<{ agentId: string; agentAliasId: string; aliasArn: string }>;

  /**
   * Updates an existing Bedrock-hosted agent.
   * Since Bedrock does not allow partial updates, the full agent definition
   * (name, foundation model, role, action groups, etc.) must be provided.
   * Also updates the agent's alias for collaboration.
   *
   * @param agentId - The Bedrock agent identifier.
   * @param currentAgent - The current persisted agent data.
   * @param updateData - The new update data to apply to the agent.
   * @param validActionGroups - The action groups associated with the agent, already validated.
   * @returns An object containing the updated alias ID and ARN.
   */
  updateBedrockAgent(
    agentId: string,
    currentAgent: Agent,
    updateData: UpdateAgentDto,
    validActionGroups: ActionGroup[],
  ): Promise<{ agentAliasId: string; aliasArn: string }>;

  /**
   * Deletes a Bedrock-hosted agent and its alias.
   * This removes the agent and alias definitions from Bedrock but does not
   * automatically clean up local database records.
   *
   * @param agentId - The Bedrock agent identifier to delete.
   * @param agentAliasId - The Bedrock alias identifier to delete (optional).
   * @returns A void promise once deletion is complete in Bedrock.
   */
  deleteBedrockAgent(agentId: string, agentAliasId?: string): Promise<void>;
}

/**
 * Injection token for BedrockAgentService.
 */
export const BedrockAgentServiceToken = Symbol('BedrockAgentService');
