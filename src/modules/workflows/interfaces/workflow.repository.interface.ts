import { IRepository } from 'src/common/interfaces/repository.interface';
import { PaginationParams } from 'src/common/pagination/pagination.params';

import { Workflow } from './workflow.interface';

export interface IWorkflowRepository extends IRepository<Workflow> {
  /**
   * Retrieves all workflows from the database.
   * @returns An array of Workflow objects.
   */
  findAll(): Promise<Workflow[]>;

  /**
   * Finds a single workflow by its UUID.
   * @param id - The UUID of the workflow.
   * @returns The Workflow if found, otherwise null.
   */
  findById(id: string): Promise<Workflow | null>;

  /**
   * Retrieves workflows with pagination.
   * @param opts - Pagination options: page and limit.
   * @returns An object containing paginated items and total count.
   */
  findAllPaginated(opts: PaginationParams): Promise<{
    items: Workflow[];
    total: number;
  }>;

  /**
   * Retrieves all workflows that include a specific agent as a collaborator.
   * @param agentId - The UUID of the agent.
   * @returns A list of Workflow objects associated with the agent.
   */
  findByAgentId(agentId: string): Promise<Workflow[]>;
}

export const WorkflowRepositoryToken = Symbol('WorkflowRepository');
