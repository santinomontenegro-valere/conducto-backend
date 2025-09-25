import { PaginationParams } from 'src/common/pagination/pagination.params';

import { CreateWorkflowDto } from '../dto/create-workflow.dto';
import { Workflow } from './workflow.interface';

/**
 * Service interface for managing Workflow business logics.
 */
export interface IWorkflowService {
  /**
   * Creates a new workflow as a supervisor agent, associating collaborator agents.
   * For STATIC workflows, stores the Bedrock agent ID, alias ID, and alias ARN.
   * @param data - The data for the new workflow.
   * @returns The created workflow.
   */
  create(data: CreateWorkflowDto): Promise<Workflow>;

  /**
   * Retrieves all workflows with pagination.
   * @param params - Pagination parameters (page, limit).
   * @returns Paginated list of workflows and total count.
   */
  findAll(
    params: PaginationParams,
  ): Promise<{ items: Workflow[]; total: number }>;

  /**
   * Finds a workflow by its ID.
   * @param id - The UUID of the workflow.
   * @returns The workflow if found, otherwise null.
   */
  findById(id: string): Promise<Workflow | null>;

  /**
   * Deletes a workflow by ID and returns the deleted entity.
   * For STATIC workflows, also deletes the Bedrock agent and its alias.
   * @param id - The UUID of the workflow.
   * @returns The deleted workflow.
   */
  delete(id: string): Promise<Workflow>;

  /**
   * Retrieves all workflows that include a specific agent as a collaborator.
   * @param agentId - The UUID of the agent.
   * @returns A list of workflows that use the given agent.
   */
  findAllWorkflowsUsingAgent(agentId: string): Promise<Workflow[]>;
}

export const WorkflowServiceToken = Symbol('WorkflowService');
