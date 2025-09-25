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

import { CreateToolDto } from '../dto/create-tool.dto';
import { UpdateToolDto } from '../dto/update-tool.dto';
import {
  IToolService,
  ToolServiceToken,
} from '../interfaces/tool-service.interface';
import { PaginatedToolResponse } from '../responses/tool.paginated.response';
import { ToolResponse } from '../responses/tool.response';

@ApiTags('Tools')
@ApiResponse({
  description: 'Conducto error response',
  type: ConductoExceptionResponse,
})
@Controller('tools')
export class ToolController {
  constructor(
    @Inject(ToolServiceToken)
    private readonly toolService: IToolService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new tool' })
  @ApiCreatedResponse({
    status: HttpStatus.CREATED,
    description: 'Tool created successfully',
    type: ToolResponse,
  })
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateToolDto): Promise<ToolResponse> {
    const tool = await this.toolService.create(dto);
    return plainToInstance(ToolResponse, tool, {
      excludeExtraneousValues: true,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all tools' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Paginated list of tools',
    type: PaginatedToolResponse,
  })
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Query() params: PaginationParams,
  ): Promise<PaginatedToolResponse> {
    const { items, total } = await this.toolService.findAll(params);
    const responseItems = items.map((item) =>
      plainToInstance(ToolResponse, item, { excludeExtraneousValues: true }),
    );
    return new PaginatedToolResponse(responseItems, params, total);
  }

  @Get('id/:id')
  @ApiOperation({ summary: 'Get a tool by ID' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Tool found',
    type: ToolResponse,
  })
  @ApiNotFoundResponse({
    description: 'Tool not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async getById(@Param() { id }: UUIDParam): Promise<ToolResponse> {
    const tool = await this.toolService.findById(id);
    if (!tool) throw new ConductoNotFoundException('Tool not found');
    return plainToInstance(ToolResponse, tool, {
      excludeExtraneousValues: true,
    });
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a tool by ID' })
  @ApiOkResponse({
    status: HttpStatus.OK,
    description: 'Tool updated',
    type: ToolResponse,
  })
  @ApiNotFoundResponse({
    description: 'Tool not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async update(
    @Param() { id }: UUIDParam,
    @Body() dto: UpdateToolDto,
  ): Promise<ToolResponse> {
    const updatedTool = await this.toolService.update(id, dto);
    if (!updatedTool) throw new ConductoNotFoundException('Tool not found');
    return plainToInstance(ToolResponse, updatedTool, {
      excludeExtraneousValues: true,
    });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a tool by ID' })
  @ApiOkResponse({
    description: 'Tool deleted',
    type: ToolResponse,
  })
  @ApiNotFoundResponse({
    description: 'Tool not found',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async delete(@Param() { id }: UUIDParam): Promise<ToolResponse> {
    const deletedTool = await this.toolService.delete(id);
    if (!deletedTool) throw new ConductoNotFoundException('Tool not found');
    return plainToInstance(ToolResponse, deletedTool, {
      excludeExtraneousValues: true,
    });
  }
}
