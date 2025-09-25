/* eslint-disable @typescript-eslint/no-explicit-any */
import { Injectable } from '@nestjs/common';
import { DeleteResult, Repository, UpdateResult } from 'typeorm';

import { IRepository } from '../interfaces/repository.interface';

/**
 * Abstract repository class.
 */
@Injectable()
export abstract class AbstractRepository<T extends object>
  implements IRepository<T>
{
  protected constructor(protected readonly entity: Repository<T>) {}

  async create(entity: T): Promise<T> {
    const data = this.entity.create(entity);
    return this.entity.save(data);
  }

  async createMany(entities: T[]): Promise<T[]> {
    const data = this.entity.create(entities);
    return this.entity.save(data);
  }

  async save(entity: T): Promise<T> {
    return this.entity.save(entity);
  }

  async updateOne(id: string | number, entity: T): Promise<UpdateResult> {
    return this.entity.update(id, entity);
  }

  async updateMany(entities: T[]): Promise<T[]> {
    return this.entity.save(entities);
  }

  async deleteById(id: string | number): Promise<DeleteResult> {
    return this.entity.delete(id);
  }

  async deleteMany(ids: number[] | string[]): Promise<DeleteResult> {
    return this.entity.delete(ids);
  }
}
