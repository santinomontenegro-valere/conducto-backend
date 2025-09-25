import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/abstract/abstract.repository';
import { ConductoNotFoundException } from 'src/common/exceptions/custom.exception';
import { PaginationParams } from 'src/common/pagination/pagination.params';

import { UpdateToolDto } from '../dto/update-tool.dto';
import { ToolEntity } from '../entities/tool.entity';
import { IToolRepository } from '../interfaces/tool-repository.interface';
import { Tool } from '../interfaces/tool.interface';

@Injectable()
export class ToolRepository
  extends AbstractRepository<Tool>
  implements IToolRepository
{
  constructor(
    @InjectRepository(ToolEntity)
    private readonly toolRepo: Repository<ToolEntity>,
  ) {
    super(toolRepo);
  }

  async findAll(): Promise<Tool[]> {
    const entities = await this.entity.find();
    return entities.map((entity) => ({ ...entity }));
  }

  async findById(id: string): Promise<Tool | null> {
    const entity = await this.entity.findOne({ where: { id } });
    if (!entity) throw new ConductoNotFoundException('Tool not found');
    return { ...entity };
  }

  async update(id: string, data: UpdateToolDto): Promise<Tool> {
    const tool = await this.entity.findOne({ where: { id } });
    if (!tool) throw new ConductoNotFoundException('Tool not found');

    Object.assign(tool, data);
    const saved = await this.entity.save(tool);
    return { ...saved };
  }

  async findAllPaginated(
    params: PaginationParams,
  ): Promise<{ items: Tool[]; total: number }> {
    const [entities, total] = await this.entity.findAndCount({
      take: params.limit,
      skip: (params.page - 1) * params.limit,
      order: { createdAt: 'DESC' },
    });

    return { items: entities.map((entity) => ({ ...entity })), total };
  }
}
