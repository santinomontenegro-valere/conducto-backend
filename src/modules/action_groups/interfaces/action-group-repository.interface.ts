import { IRepository } from 'src/common/interfaces/repository.interface';
import { PaginationParams } from 'src/common/pagination/pagination.params';

import { ActionGroup } from './action-group.interface';

/**
 * Repository interface for managing ActionGroup entities in the database.
 */
export interface IActionGroupRepository extends IRepository<ActionGroup> {
  /**
   * Retrieves all action groups.
   * @returns An array of ActionGroupEntity.
   */
  findAll(): Promise<ActionGroup[]>;

  /**
   * Finds an action group by its ID.
   * @param id - The UUID of the action group.
   * @returns The ActionGroupEntity if found, otherwise null.
   */
  findById(id: string): Promise<ActionGroup | null>;

  /**
   * Retrieves a paginated list of action groups.
   * @param params - The pagination parameters including `page` and `limit`.
   * @returns An object containing the paginated list of ActionGroups and the total count.
   */
  findAllPaginated(
    params: PaginationParams,
  ): Promise<{ items: ActionGroup[]; total: number }>;
}

export const ActionGroupRepositoryToken = Symbol('ActionGroupRepository');
