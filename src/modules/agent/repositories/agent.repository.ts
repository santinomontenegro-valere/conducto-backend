import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/abstract/abstract.repository';

import { AgentEntity } from '../entities/agent.entity';
import { Agent } from '../interfaces/agent.interface';
import { IAgentRepository } from '../interfaces/agent.repository.interface';

@Injectable()
export class AgentRepository
  extends AbstractRepository<Agent>
  implements IAgentRepository
{
  constructor(
    @InjectRepository(AgentEntity)
    private readonly repo: Repository<AgentEntity>,
  ) {
    super(repo);
  }

  async findAll(): Promise<Agent[]> {
    const entities = await this.entity.find({
      relations: ['actionGroups', 'actionGroups.tools'],
    });
    return entities.map((entity) => ({ ...entity }));
  }

  async findById(id: string): Promise<Agent | null> {
    const entity = await this.entity.findOne({
      where: { id },
      relations: ['actionGroups', 'actionGroups.tools'],
    });
    return entity ? { ...entity } : null;
  }

  async findByName(name: string): Promise<Agent | null> {
    const entity = await this.entity.findOne({
      where: { name },
      relations: ['actionGroups', 'actionGroups.tools'],
    });
    return entity ? { ...entity } : null;
  }

  async findAllPaginated({
    page,
    limit,
  }: {
    page: number;
    limit: number;
  }): Promise<{ items: Agent[]; total: number }> {
    const [entities, total] = await this.entity.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: ['actionGroups', 'actionGroups.tools'],
    });
    return { items: entities.map((entity) => ({ ...entity })), total };
  }

  async findByActionGroupId(actionGroupId: string): Promise<Agent[]> {
    return this.repo
      .createQueryBuilder('agent')
      .leftJoinAndSelect('agent.actionGroups', 'ag')
      .where('ag.id = :actionGroupId', { actionGroupId })
      .getMany();
  }

  async findByToolId(toolId: string): Promise<Agent[]> {
    return this.repo
      .createQueryBuilder('agent')
      .leftJoinAndSelect('agent.actionGroups', 'ag')
      .leftJoinAndSelect('ag.tools', 'tool')
      .where('tool.id = :toolId', { toolId })
      .getMany();
  }
}
