import { DeleteResult, UpdateResult } from 'typeorm';

/**
 * Generic repository interface for performing CRUD operations on entities.
 * @typeParam T - The type of the entity managed by the repository.
 */
export interface IRepository<T> {
  /**
   * Creates a new entity in the data store.
   * @param entity - Partial entity data to create the new entity.
   * @returns A promise that resolves to the created entity.
   */
  create(entity: Partial<T>): Promise<T>;

  /**
   * Creates multiple entities in the data store.
   * @param entities - Array of partial entity data to create the entities.
   * @returns A promise that resolves to an array of created entities.
   */
  createMany(entities: Partial<T>[]): Promise<T[]>;

  /**
   * Saves an entity, creating it if it doesn't exist or updating it if it does.
   * @param entity - The entity to save.
   * @returns A promise that resolves to the saved entity.
   */
  save(entity: T): Promise<T>;

  /**
   * Updates a single entity identified by its ID.
   * @param id - The unique identifier of the entity to update (number or string).
   * @param entity - Partial entity data with the fields to update.
   * @returns A promise that resolves to an UpdateResult indicating the outcome of the update operation.
   */
  updateOne(id: number | string, entity: Partial<T>): Promise<UpdateResult>;

  /**
   * Updates multiple entities in the data store.
   * @param entities - Array of partial entity data with updates to apply.
   * @returns A promise that resolves to an array of updated entities.
   */
  updateMany(entities: Partial<T>[]): Promise<T[]>;

  /**
   * Deletes a single entity by its ID.
   * @param id - The unique identifier of the entity to delete (number or string).
   * @returns A promise that resolves to a DeleteResult indicating the outcome of the delete operation.
   */
  deleteById(id: number | string): Promise<DeleteResult>;

  /**
   * Deletes multiple entities by their IDs.
   * @param ids - Array of unique identifiers (numbers or strings) of the entities to delete.
   * @returns A promise that resolves to a DeleteResult indicating the outcome of the delete operation.
   */
  deleteMany(ids: number[] | string[]): Promise<DeleteResult>;
}
