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

import { CreateAgentDto } from '../dto/create-agent.dto';
import { UpdateAgentDto } from '../dto/update-agent.dto';
import {
  AgentServiceToken,
  IAgentService,
} from '../interfaces/agent.service.interface';
import { PaginatedAgentResponse } from '../response/agent.paginated.response';
import { AgentResponse } from '../response/agent.response';

@ApiTags('Agents')
@ApiResponse({
  description: 'Conducto error response',
  type: ConductoExceptionResponse,
})
@Controller('agents')
export class AgentsController {
  constructor(
    @Inject(AgentServiceToken)
    private readonly agentService: IAgentService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new agent' })
  @ApiCreatedResponse({
    status: HttpStatus.CREATED,
    description: 'Agent created successfully',
    type: AgentResponse,
  })
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateAgentDto): Promise<AgentResponse> {
    const created = await this.agentService.create(dto);
    return plainToInstance(AgentResponse, created, {
      excludeExtraneousValues: true,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all agents' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'List of agents',
    type: PaginatedAgentResponse,
  })
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Query() params: PaginationParams,
  ): Promise<PaginatedAgentResponse> {
    const { items, total } = await this.agentService.findAll(params);
    const responseItems = items.map((item) =>
      plainToInstance(AgentResponse, item, { excludeExtraneousValues: true }),
    );
    return new PaginatedAgentResponse(responseItems, params, total);
  }

  @Get('id/:id')
  @ApiOperation({ summary: 'Get agent by ID' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Agent found',
    type: AgentResponse,
  })
  @ApiNotFoundResponse({
    description: 'Agent not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async getById(@Param() { id }: UUIDParam): Promise<AgentResponse> {
    const agent = await this.agentService.findById(id);
    if (!agent) throw new ConductoNotFoundException('Agent not found');
    return plainToInstance(AgentResponse, agent, {
      excludeExtraneousValues: true,
    });
  }

  @Get('name/:name')
  @ApiOperation({ summary: 'Get agent by name' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Agent found',
    type: AgentResponse,
  })
  @ApiNotFoundResponse({
    description: 'Agent not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async getByName(@Param('name') name: string): Promise<AgentResponse> {
    const agent = await this.agentService.findByName(name);
    if (!agent) throw new ConductoNotFoundException('Agent not found');
    return plainToInstance(AgentResponse, agent, {
      excludeExtraneousValues: true,
    });
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update agent by ID' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Agent updated',
    type: AgentResponse,
  })
  @ApiNotFoundResponse({
    description: 'Agent not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param() { id }: UUIDParam,
    @Body() dto: UpdateAgentDto,
  ): Promise<AgentResponse> {
    const updated = await this.agentService.update(id, dto);
    if (!updated) throw new ConductoNotFoundException('Agent not found');
    return plainToInstance(AgentResponse, updated, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete agent by ID' })
  @ApiOkResponse({
    description: 'Agent deleted',
    type: AgentResponse,
  })
  @ApiNotFoundResponse({
    description: 'Agent not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async delete(@Param() { id }: UUIDParam): Promise<AgentResponse> {
    const deleted = await this.agentService.delete(id);
    if (!deleted) throw new ConductoNotFoundException('Agent not found');
    return plainToInstance(AgentResponse, deleted, {
      excludeExtraneousValues: true,
    });
  }
}
