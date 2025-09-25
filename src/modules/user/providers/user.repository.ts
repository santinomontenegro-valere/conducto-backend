import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/abstract/abstract.repository';
import { PaginationParams } from 'src/common/pagination/pagination.params';

import { User } from '../entities/user.entity';
import { IUserRecord } from '../interfaces/user.interface';
import { IUserRepository } from '../interfaces/user.repository.interface';

@Injectable()
export class UserRepository
  extends AbstractRepository<IUserRecord>
  implements IUserRepository
{
  constructor(
    @InjectRepository(User)
    repository: Repository<User>,
  ) {
    super(repository);
  }

  async findById(id: string): Promise<IUserRecord> {
    return await this.entity.findOne({ where: { id: id } });
  }

  async findManyAndCount({
    skip,
    limit,
  }: PaginationParams): Promise<[IUserRecord[], number]> {
    return await this.entity.findAndCount({ skip: skip, take: limit });
  }

  async existsById(id: string): Promise<boolean> {
    return this.entity.exists({ where: { id } });
  }
}
