import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';

import { UUIDParam } from 'src/common/dto/uuid.param';
import { ConductoExceptionResponse } from 'src/common/exceptions/custom-exception.response';
import { ConductoNotFoundException } from 'src/common/exceptions/custom.exception';
import { PaginationParams } from 'src/common/pagination/pagination.params';

import { CreateActionGroupDto } from '../dto/create-action-group.dto';
import { UpdateActionGroupDto } from '../dto/update-action-group.dto';
import {
  ActionGroupServiceToken,
  IActionGroupService,
} from '../interfaces/action-group-service.interface';
import { PaginatedActionGroupResponse } from '../responses/action-group.paginated.response';
import { ActionGroupResponse } from '../responses/action-group.response';

@ApiTags('Action Groups')
@ApiResponse({
  description: 'Conducto error response',
  type: ConductoExceptionResponse,
})
@Controller('action-groups')
export class ActionGroupController {
  constructor(
    @Inject(ActionGroupServiceToken)
    private readonly actionGroupService: IActionGroupService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new action group' })
  @ApiCreatedResponse({
    status: HttpStatus.CREATED,
    description: 'Action group created successfully',
    type: ActionGroupResponse,
  })
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateActionGroupDto,
  ): Promise<ActionGroupResponse> {
    const created = await this.actionGroupService.create(dto);
    return plainToInstance(ActionGroupResponse, created, {
      excludeExtraneousValues: true,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all action groups (paginated)' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'List of all action groups',
    type: PaginatedActionGroupResponse,
  })
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Query() params: PaginationParams,
  ): Promise<PaginatedActionGroupResponse> {
    const { items, total } = await this.actionGroupService.findAll(params);
    const responses = items.map((item) =>
      plainToInstance(ActionGroupResponse, item, {
        excludeExtraneousValues: true,
      }),
    );
    return new PaginatedActionGroupResponse(responses, params, total);
  }

  @Get('id/:id')
  @ApiOperation({ summary: 'Get an action group by ID' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Action group found',
    type: ActionGroupResponse,
  })
  @ApiNotFoundResponse({
    description: 'Action group not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async getById(@Param() { id }: UUIDParam): Promise<ActionGroupResponse> {
    const actionGroup = await this.actionGroupService.findById(id);
    if (!actionGroup)
      throw new ConductoNotFoundException('Action group not found');
    return plainToInstance(ActionGroupResponse, actionGroup, {
      excludeExtraneousValues: true,
    });
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an action group by ID' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Action group updated',
    type: ActionGroupResponse,
  })
  @ApiNotFoundResponse({
    description: 'Action group not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param() { id }: UUIDParam,
    @Body() dto: UpdateActionGroupDto,
  ): Promise<ActionGroupResponse> {
    const updated = await this.actionGroupService.update(id, dto);
    if (!updated) throw new ConductoNotFoundException('Action group not found');
    return plainToInstance(ActionGroupResponse, updated, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an action group by ID' })
  @ApiOkResponse({
    description: 'Action group deleted',
    type: ActionGroupResponse,
  })
  @ApiNotFoundResponse({
    description: 'Action group not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async delete(@Param() { id }: UUIDParam): Promise<ActionGroupResponse> {
    const deleted = await this.actionGroupService.delete(id);
    if (!deleted) throw new ConductoNotFoundException('Action group not found');
    return plainToInstance(ActionGroupResponse, deleted, {
      excludeExtraneousValues: true,
    });
  }
}
