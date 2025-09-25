import { Inject, Injectable } from '@nestjs/common';

import { ConductoNotFoundException } from 'src/common/exceptions/custom.exception';
import { PaginationParams } from 'src/common/pagination/pagination.params';
import { sanitizeString } from 'src/common/utils/sanitize-string';
import {
  ActionGroupDeletedEvent,
  ActionGroupUpdatedEvent,
  AgentSyncEvents,
} from 'src/modules/agent/events/agent-sync.events';
import {
  EventEmitterToken,
  IEventEmitter,
} from 'src/modules/event-emitter/interfaces/event-emitter.interface';
import {
  IToolService,
  ToolServiceToken,
} from 'src/modules/tools/interfaces/tool-service.interface';

import { CreateActionGroupDto } from '../dto/create-action-group.dto';
import { CreateFunctionSchemaDto } from '../dto/create-function-schema.dto';
import { UpdateActionGroupDto } from '../dto/update-action-group.dto';
import {
  ActionGroupRepositoryToken,
  IActionGroupRepository,
} from '../interfaces/action-group-repository.interface';
import { IActionGroupService } from '../interfaces/action-group-service.interface';
import { ActionGroup } from '../interfaces/action-group.interface';
import { FunctionSchema } from '../interfaces/function-schema.interface';

@Injectable()
export class ActionGroupService implements IActionGroupService {
  constructor(
    @Inject(ActionGroupRepositoryToken)
    private readonly repo: IActionGroupRepository,
    @Inject(ToolServiceToken) private readonly toolService: IToolService,
    @Inject(EventEmitterToken) private readonly eventEmitter: IEventEmitter,
  ) {}

  async create(data: CreateActionGroupDto): Promise<ActionGroup> {
    const tools = await Promise.all(
      (data.toolIds ?? []).map((id) => this.toolService.findById(id)),
    );
    const validTools = tools.filter(Boolean);

    const fullFunctionSchema = this.buildFunctionSchema(
      data.actionGroupName,
      data.functionSchema,
    );

    const actionGroupToCreate: Partial<ActionGroup> = {
      actionGroupName: sanitizeString(data.actionGroupName),
      description: data.description,
      tools: validTools,
      functionSchema: fullFunctionSchema,
    };

    return this.repo.create(actionGroupToCreate);
  }

  async update(
    id: string,
    data: UpdateActionGroupDto,
  ): Promise<ActionGroup | null> {
    if (data.actionGroupName) {
      data.actionGroupName = sanitizeString(data.actionGroupName);
    }

    const entity = await this.repo.findById(id);
    if (!entity) return null;

    if (data.toolIds) {
      const tools = await Promise.all(
        data.toolIds.map((id) => this.toolService.findById(id)),
      );
      entity.tools = tools.filter(Boolean);
    }

    const { toolIds, ...rest } = data;

    Object.assign(entity, {
      ...rest,
    });

    const updated = await this.repo.save(entity);

    this.eventEmitter.emit<ActionGroupUpdatedEvent>(
      AgentSyncEvents.ACTION_GROUP_UPDATED,
      { actionGroupId: updated.id },
    );

    return updated;
  }

  async findAll(
    params: PaginationParams,
  ): Promise<{ items: ActionGroup[]; total: number }> {
    return this.repo.findAllPaginated(params);
  }

  async findById(id: string): Promise<ActionGroup | null> {
    return this.repo.findById(id);
  }

  async delete(id: string): Promise<ActionGroup> {
    const existing = await this.repo.findById(id);
    if (!existing)
      throw new ConductoNotFoundException('Action group not found');

    await this.eventEmitter.emit<ActionGroupDeletedEvent>(
      AgentSyncEvents.ACTION_GROUP_DELETED,
      { actionGroupId: existing.id },
    );

    await this.repo.deleteById(id);

    return existing;
  }

  private buildFunctionSchema(
    actionGroupName: string,
    dto: CreateFunctionSchemaDto,
  ): FunctionSchema {
    const requiredParameters = Object.keys(dto.parameters);

    return {
      openapi: '3.0.0',
      info: {
        title: actionGroupName,
        version: '1.0.0',
      },
      paths: {
        '/invoke': {
          post: {
            summary: dto.description,
            description: dto.description,
            operationId: dto.name,
            requestBody: {
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: dto.parameters,
                    required: requiredParameters,
                  },
                },
              },
            },
            responses: {
              '200': {
                description: 'Successful response',
              },
            },
          },
        },
      },
    };
  }
}
