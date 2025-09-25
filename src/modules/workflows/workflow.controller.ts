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

import { CreateWorkflowDto } from './dto/create-workflow.dto';
import {
  IWorkflowService,
  WorkflowServiceToken,
} from './interfaces/workflow.service.interface';
import { PaginatedWorkflowResponse } from './responses/workflow.paginated.response';
import { WorkflowResponse } from './responses/workflow.response';

@ApiTags('Workflows')
@ApiResponse({
  description: 'Conducto error response',
  type: ConductoExceptionResponse,
})
@Controller('workflows')
export class WorkflowsController {
  constructor(
    @Inject(WorkflowServiceToken)
    private readonly workflowService: IWorkflowService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new workflow' })
  @ApiCreatedResponse({
    status: HttpStatus.CREATED,
    description: 'Workflow created successfully',
    type: WorkflowResponse,
  })
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateWorkflowDto): Promise<WorkflowResponse> {
    const created = await this.workflowService.create(dto);
    return plainToInstance(WorkflowResponse, created, {
      excludeExtraneousValues: true,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all workflows' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'List of workflows',
    type: PaginatedWorkflowResponse,
  })
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query() params: PaginationParams,
  ): Promise<PaginatedWorkflowResponse> {
    const { items, total } = await this.workflowService.findAll(params);
    const responseItems = items.map((item) =>
      plainToInstance(WorkflowResponse, item, {
        excludeExtraneousValues: true,
      }),
    );
    return new PaginatedWorkflowResponse(responseItems, params, total);
  }

  @Get('id/:id')
  @ApiOperation({ summary: 'Get workflow by ID' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Workflow found',
    type: WorkflowResponse,
  })
  @ApiNotFoundResponse({
    description: 'Workflow not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async findById(@Param() { id }: UUIDParam): Promise<WorkflowResponse> {
    const workflow = await this.workflowService.findById(id);
    if (!workflow) throw new ConductoNotFoundException('Workflow not found');
    return plainToInstance(WorkflowResponse, workflow, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete workflow by ID' })
  @ApiOkResponse({
    description: 'Workflow deleted',
    type: WorkflowResponse,
  })
  @ApiNotFoundResponse({
    description: 'Workflow not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async delete(@Param() { id }: UUIDParam): Promise<WorkflowResponse> {
    const deleted = await this.workflowService.delete(id);
    if (!deleted) throw new ConductoNotFoundException('Workflow not found');
    return plainToInstance(WorkflowResponse, deleted, {
      excludeExtraneousValues: true,
    });
  }
}
