import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/abstract/abstract.repository';

import { WorkflowEntity } from '../entities/workflow.entity';
import { Workflow } from '../interfaces/workflow.interface';
import { IWorkflowRepository } from '../interfaces/workflow.repository.interface';

@Injectable()
export class WorkflowRepository
  extends AbstractRepository<Workflow>
  implements IWorkflowRepository
{
  constructor(
    @InjectRepository(WorkflowEntity)
    private readonly repo: Repository<WorkflowEntity>,
  ) {
    super(repo);
  }

  async findAll(): Promise<Workflow[]> {
    const entities = await this.entity.find({
      relations: ['agents'],
    });
    return entities.map((entity) => ({ ...entity }));
  }

  async findById(id: string): Promise<Workflow | null> {
    const entity = await this.entity.findOne({
      where: { id },
      relations: ['agents'],
    });
    return entity ? { ...entity } : null;
  }

  async findAllPaginated({
    page,
    limit,
  }: {
    page: number;
    limit: number;
  }): Promise<{ items: Workflow[]; total: number }> {
    const [entities, total] = await this.entity.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      relations: ['agents'],
    });
    return { items: entities.map((entity) => ({ ...entity })), total };
  }

  async findByAgentId(agentId: string): Promise<Workflow[]> {
    return this.repo
      .createQueryBuilder('workflow')
      .leftJoinAndSelect('workflow.agents', 'agent')
      .where('agent.id = :agentId', { agentId })
      .getMany();
  }
}
