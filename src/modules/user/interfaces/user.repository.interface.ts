import { IRepository } from 'src/common/interfaces/repository.interface';
import { PaginationParams } from 'src/common/pagination/pagination.params';

import { IUserRecord } from './user.interface';

export const UserRepositoryToken = Symbol('UserRepository');

export interface IUserRepository extends IRepository<IUserRecord> {
  /**
   * Find user by Id
   * @param id - unique id of the user
   */
  findById(id: string): Promise<IUserRecord>;

  /**
   * Find many users and count all
   * @param params - pagination parameters skip and limit (take)
   */
  findManyAndCount(params: PaginationParams): Promise<[IUserRecord[], number]>;

  /**
   * Check wether the record exists in the database
   * @param id - unique id of users
   */
  existsById(id: string): Promise<boolean>;
}
