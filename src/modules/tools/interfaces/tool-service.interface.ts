import { PaginationParams } from 'src/common/pagination/pagination.params';

import { CreateToolDto } from '../dto/create-tool.dto';
import { UpdateToolDto } from '../dto/update-tool.dto';
import { Tool } from './tool.interface';

/**
 * Service interface for managing Tool business logic.
 */
export interface IToolService {
  /**
   * Creates a new tool.
   * @param data - The data to create the tool.
   * @returns The created ToolEntity.
   */
  create(data: CreateToolDto): Promise<Tool>;

  /**
   * Retrieves all tools.
   * @returns A list of ToolEntity.
   */
  findAll(params: PaginationParams): Promise<{ items: Tool[]; total: number }>;

  /**
   * Finds a tool by its ID.
   * @param id - The UUID of the tool.
   * @returns The ToolEntity if found, otherwise null.
   */
  findById(id: string): Promise<Tool>;

  /**
   * Updates a tool with new data.
   * @param id - The UUID of the tool.
   * @param data - Partial data to update the Tool.
   * @returns The updated ToolEntity.
   */
  update(id: string, data: UpdateToolDto): Promise<Tool>;

  /**
   * Deletes a tool by ID and returns the deleted entity.
   * @param id - The UUID of the tool.
   * @returns The deleted ToolEntity.
   */
  delete(id: string): Promise<Tool>;
}

export const ToolServiceToken = Symbol('ToolService');
