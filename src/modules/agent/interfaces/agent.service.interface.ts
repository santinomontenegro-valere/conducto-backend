import { PaginationParams } from 'src/common/pagination/pagination.params';

import { CreateAgentDto } from '../dto/create-agent.dto';
import { UpdateAgentDto } from '../dto/update-agent.dto';
import { Agent } from './agent.interface';

/**
 * Service interface for managing Agent business logics.
 */
export interface IAgentService {
  /**
   * Creates a new agent, optionally integrating with Bedrock for STATIC agents.
   * For STATIC agents, stores the Bedrock agent ID, alias ID, and alias ARN.
   * @param data - The data for the new agent.
   * @returns The created agent.
   */
  create(data: CreateAgentDto): Promise<Agent>;

  /**
   * Retrieves all agents with pagination.
   * @param params - Pagination parameters (page, limit).
   * @returns Paginated list of agents and total count.
   */
  findAll(params: PaginationParams): Promise<{ items: Agent[]; total: number }>;

  /**
   * Finds an agent by its ID.
   * @param id - The UUID of the agent.
   * @returns The agent if found, otherwise null.
   */
  findById(id: string): Promise<Agent | null>;

  /**
   * Finds an agent by its name.
   * @param name - The name of the agent.
   * @returns The agent if found, otherwise null.
   */
  findByName(name: string): Promise<Agent | null>;

  /**
   * Updates an existing agent, including its Bedrock configuration for STATIC agents.
   * Updates the agent's alias ID and ARN if applicable.
   * @param id - The UUID of the agent.
   * @param data - Partial data to update the agent.
   * @returns The updated agent, or null if not found.
   */
  update(id: string, data: UpdateAgentDto): Promise<Agent | null>;

  /**
   * Deletes an agent by ID and returns the deleted entity.
   * For STATIC agents, also deletes the Bedrock agent and its alias.
   * @param id - The UUID of the agent.
   * @returns The deleted agent.
   */
  delete(id: string): Promise<Agent>;

  /**
   * Retrieves all agents associated with a specific action group.
   * @param actionGroupId - The UUID of the action group.
   * @returns A list of agents that use the given action group.
   */
  findAllAgentsUsingActionGroup(actionGroupId: string): Promise<Agent[]>;

  /**
   * Retrieves all agents associated with a specific tool.
   * @param toolId - The UUID of the tool.
   * @returns A list of agents that use the given tool.
   */
  findAllAgentsUsingTool(toolId: string): Promise<Agent[]>;

  /**
   * Updates the alias information (agentAliasId and aliasArn) for an agent.
   * Used during synchronization to ensure Bedrock alias data is persisted.
   * @param id - The UUID of the agent.
   * @param agentAliasId - The Bedrock alias ID for the agent.
   * @param aliasArn - The Bedrock alias ARN for the agent.
   * @returns A void promise once the alias information is updated.
   */
  updateAliasInfo(
    id: string,
    agentAliasId: string,
    aliasArn: string,
  ): Promise<void>;
}

export const AgentServiceToken = Symbol('AgentService');
