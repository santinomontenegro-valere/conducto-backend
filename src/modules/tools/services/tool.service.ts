import { Inject, Injectable } from '@nestjs/common';

import { ConductoNotFoundException } from 'src/common/exceptions/custom.exception';
import { PaginationParams } from 'src/common/pagination/pagination.params';
import { sanitizeString } from 'src/common/utils/sanitize-string';
import {
  AgentSyncEvents,
  ToolDeletedEvent,
  ToolUpdatedEvent,
} from 'src/modules/agent/events/agent-sync.events';
import {
  EventEmitterToken,
  IEventEmitter,
} from 'src/modules/event-emitter/interfaces/event-emitter.interface';

import { CreateToolDto } from '../dto/create-tool.dto';
import { UpdateToolDto } from '../dto/update-tool.dto';
import {
  IToolRepository,
  ToolRepositoryToken,
} from '../interfaces/tool-repository.interface';
import { IToolService } from '../interfaces/tool-service.interface';
import { Tool } from '../interfaces/tool.interface';

@Injectable()
export class ToolService implements IToolService {
  constructor(
    @Inject(ToolRepositoryToken) private readonly toolRepo: IToolRepository,
    @Inject(EventEmitterToken) private readonly eventEmitter: IEventEmitter,
  ) {}

  async create(data: CreateToolDto): Promise<Tool> {
    const sanitizedName = sanitizeString(data.name);
    return this.toolRepo.create({ ...data, name: sanitizedName });
  }

  async findAll(
    params: PaginationParams,
  ): Promise<{ items: Tool[]; total: number }> {
    return this.toolRepo.findAllPaginated(params);
  }

  async findById(id: string): Promise<Tool | null> {
    return this.toolRepo.findById(id);
  }

  async update(id: string, dto: UpdateToolDto): Promise<Tool | null> {
    if (dto.name) {
      dto.name = sanitizeString(dto.name);
    }
    const updated = await this.toolRepo.update(id, dto);
    if (!updated) return null;

    this.eventEmitter.emit<ToolUpdatedEvent>(AgentSyncEvents.TOOL_UPDATED, {
      toolId: updated.id,
    });

    return updated;
  }

  async delete(id: string): Promise<Tool | null> {
    const existing = await this.toolRepo.findById(id);
    if (!existing) throw new ConductoNotFoundException('Tool not found');

    await this.eventEmitter.emit<ToolDeletedEvent>(
      AgentSyncEvents.TOOL_DELETED,
      { toolId: existing.id },
    );

    await this.toolRepo.deleteById(id);

    return existing;
  }
}
