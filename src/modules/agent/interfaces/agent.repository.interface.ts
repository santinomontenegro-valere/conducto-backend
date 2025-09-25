import { IRepository } from 'src/common/interfaces/repository.interface';

import { Agent } from './agent.interface';

export interface IAgentRepository extends IRepository<Agent> {
  /**
   * Retrieves all agents from the database.
   * @returns An array of AgentEntity objects.
   */
  findAll(): Promise<Agent[]>;

  /**
   * Finds a single agent by its UUID.
   * @param id - The UUID of the agent.
   * @returns The AgentEntity if found, otherwise null.
   */
  findById(id: string): Promise<Agent | null>;

  /**
   * Finds a single agent by its name.
   * @param name - The name of the agent.
   * @returns The AgentEntity if found, otherwise null.
   */
  findByName(name: string): Promise<Agent | null>;

  /**
   * Retrieves agents with pagination.
   * @param opts - Pagination options: page and limit.
   * @returns An object containing paginated items and total count.
   */
  findAllPaginated(opts: { page: number; limit: number }): Promise<{
    items: Agent[];
    total: number;
  }>;

  /**
   * Retrieves all agents that are linked to a specific action group.
   * @param actionGroupId - The UUID of the action group.
   * @returns A list of AgentEntity objects associated with the action group.
   */
  findByActionGroupId(actionGroupId: string): Promise<Agent[]>;

  /**
   * Retrieves all agents that are linked to a specific tool.
   * @param toolId - The UUID of the tool.
   * @returns A list of AgentEntity objects associated with the tool.
   */
  findByToolId(toolId: string): Promise<Agent[]>;
}

export const AgentRepositoryToken = Symbol('AgentRepository');
