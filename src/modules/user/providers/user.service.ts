import { Inject } from '@nestjs/common';

import { ConductoNotFoundException } from 'src/common/exceptions/custom.exception';
import { PaginationParams } from 'src/common/pagination/pagination.params';
import { PaginationModel } from 'src/common/pagination/paginaton.model';

import { CreateUserDto } from '../dtos/create-user.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { IUserRecord } from '../interfaces/user.interface';
import {
  IUserRepository,
  UserRepositoryToken,
} from '../interfaces/user.repository.interface';
import { IUserService } from '../interfaces/user.service.interface';

export class UserService implements IUserService {
  constructor(
    @Inject(UserRepositoryToken)
    private readonly userRepository: IUserRepository,
  ) {}

  async create(data: CreateUserDto): Promise<IUserRecord> {
    const user = await this.userRepository.create(data);
    return user;
  }

  async listAll(
    params: PaginationParams,
  ): Promise<PaginationModel<IUserRecord>> {
    const [users, total] = await this.userRepository.findManyAndCount(params);
    return new PaginationModel<IUserRecord>(users, params, total);
  }

  async findOne(id: string): Promise<IUserRecord> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ConductoNotFoundException('User not found');
    }
    return user;
  }

  async checkExistanceOrFail(id: string): Promise<void> {
    const exist = await this.userRepository.existsById(id);
    if (!exist) {
      throw new ConductoNotFoundException('User not found');
    }
  }

  async update(id: string, data: UpdateUserDto): Promise<IUserRecord> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ConductoNotFoundException('User not found');
    }
    Object.assign(user, data);
    return this.userRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    await this.checkExistanceOrFail(id);
    await this.userRepository.deleteById(id);
  }
}
