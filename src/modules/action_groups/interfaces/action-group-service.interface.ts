import { PaginationParams } from 'src/common/pagination/pagination.params';

import { CreateActionGroupDto } from '../dto/create-action-group.dto';
import { UpdateActionGroupDto } from '../dto/update-action-group.dto';
import { ActionGroup } from './action-group.interface';

/**
 * Service interface for managing ActionGroup business logic.
 */
export interface IActionGroupService {
  /**
   * Creates a new action group.
   * @param data - The data to create the action group.
   * @returns The created ActionGroupEntity.
   */
  create(data: CreateActionGroupDto): Promise<ActionGroup>;

  /**
   * Finds an action group by ID.
   * @param id - The UUID of the action group.
   * @returns The ActionGroupEntity if found, otherwise null.
   */
  findById(id: string): Promise<ActionGroup | null>;

  /**
   * Retrieves all action groups.
   * @returns A list of ActionGroupEntity.
   */
  findAll(
    params: PaginationParams,
  ): Promise<{ items: ActionGroup[]; total: number }>;

  /**
   * Updates an action group.
   * @param id - The UUID of the action group.
   * @param data - Partial data to update.
   * @returns The updated ActionGroupEntity if found, otherwise null.
   */
  update(id: string, data: UpdateActionGroupDto): Promise<ActionGroup | null>;

  /**
   * Deletes an action group by ID and returns the deleted entity.
   * @param id - The UUID of the action group.
   * @returns The deleted ActionGroupEntity.
   */
  delete(id: string): Promise<ActionGroup>;
}

export const ActionGroupServiceToken = Symbol('ActionGroupService');
