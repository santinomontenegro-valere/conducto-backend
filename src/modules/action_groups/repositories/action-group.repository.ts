import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/abstract/abstract.repository';
import { PaginationParams } from 'src/common/pagination/pagination.params';

import { ActionGroupEntity } from '../entities/action-group.entity';
import { IActionGroupRepository } from '../interfaces/action-group-repository.interface';
import { ActionGroup } from '../interfaces/action-group.interface';

@Injectable()
export class ActionGroupRepository
  extends AbstractRepository<ActionGroup>
  implements IActionGroupRepository
{
  constructor(
    @InjectRepository(ActionGroupEntity)
    private readonly actionGroupEntityRepo: Repository<ActionGroupEntity>,
  ) {
    super(actionGroupEntityRepo);
  }

  async findAll(): Promise<ActionGroup[]> {
    return this.entity.find({ relations: ['tools'] });
  }

  async findById(id: string): Promise<ActionGroup | null> {
    return this.entity.findOne({ where: { id }, relations: ['tools'] });
  }

  async findAllPaginated(
    params: PaginationParams,
  ): Promise<{ items: ActionGroup[]; total: number }> {
    const [entities, total] = await this.entity.findAndCount({
      relations: ['tools'],
      take: params.limit,
      skip: (params.page - 1) * params.limit,
      order: { createdAt: 'DESC' },
    });
    return { items: entities, total };
  }
}
