import { IRepository } from 'src/common/interfaces/repository.interface';
import { PaginationParams } from 'src/common/pagination/pagination.params';

import { UpdateToolDto } from '../dto/update-tool.dto';
import { Tool } from './tool.interface';

/**
 * Repository interface for managing Tool entities in the database.
 */
export interface IToolRepository extends IRepository<Tool> {
  /**
   * Retrieves all tool entities.
   * @returns An array of ToolEntity.
   */
  findAll(): Promise<Tool[]>;

  /**
   * Finds a tool by its ID.
   * @param id - The UUID of the tool.
   * @returns The ToolEntity if found, otherwise null.
   */
  findById(id: string): Promise<Tool | null>;

  /**
   * Updates a tool with new data.
   * @param id - The UUID of the tool.
   * @param data - Partial data to update the Tool.
   * @returns The updated ToolEntity.
   */
  update(id: string, data: UpdateToolDto): Promise<Tool>;

  /**
   * Retrieves a paginated list of tools.
   * @param params - The pagination parameters including `page` and `limit`.
   * @returns An object containing the paginated list of Tools and the total count.
   */
  findAllPaginated(
    params: PaginationParams,
  ): Promise<{ items: Tool[]; total: number }>;
}

export const ToolRepositoryToken = Symbol('ToolRepository');
