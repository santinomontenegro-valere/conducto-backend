import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { UUIDParam } from 'src/common/dto/uuid.param';
import { ConductoExceptionResponse } from 'src/common/exceptions/custom-exception.response';

import { AgentInvokeDto } from './dto/input.dto';
import {
  AgentInvocationServiceToken,
  IAgentInvocationService,
} from './interfaces/agent-invocation.service.interface';
import {
  IWorkflowInvocationService,
  WorkflowInvocationServiceToken,
} from './interfaces/workflow-invocation.service.interface';
import { AgentInvocationResponse } from './responses/invocation.response';

@ApiTags('Invocation')
@ApiResponse({
  description: 'Conducto error response',
  type: ConductoExceptionResponse,
})
@Controller('invoke')
export class AgentInvocationController {
  constructor(
    @Inject(AgentInvocationServiceToken)
    private readonly agentInvocationService: IAgentInvocationService,
    @Inject(WorkflowInvocationServiceToken)
    private readonly workflowInvocationService: IWorkflowInvocationService,
  ) {}

  @Post('agent/:id')
  @ApiOperation({
    summary: 'Invoke an agent (inline or hosted) with user input',
  })
  @ApiOkResponse({
    description: 'Agent invoked successfully',
    type: AgentInvocationResponse,
  })
  @ApiNotFoundResponse({
    description: 'Agent not found',
    type: ConductoExceptionResponse,
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async invokeAgent(
    @Param() { id }: UUIDParam,
    @Body() dto: AgentInvokeDto,
  ): Promise<AgentInvocationResponse> {
    const payload = await this.agentInvocationService.invokeAgent(id, {
      userInput: dto.input,
      enableTrace: dto.enableTrace ?? false,
      context: dto.context ?? {},
      sessionId: dto.sessionId,
    });
    return {
      message: 'Agent payload constructed and invocation result returned',
      payload,
    };
  }

  @Post('workflow/:id')
  @ApiOperation({ summary: 'Invoke a workflow with user input' })
  @ApiOkResponse({
    description: 'Workflow invoked successfully',
    type: AgentInvocationResponse,
  })
  @ApiNotFoundResponse({
    description: 'Workflow not found',
    type: ConductoExceptionResponse,
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data',
    type: ConductoExceptionResponse,
  })
  @HttpCode(HttpStatus.OK)
  async invokeWorkflow(
    @Param() { id }: UUIDParam,
    @Body() dto: AgentInvokeDto,
  ): Promise<AgentInvocationResponse> {
    return this.workflowInvocationService.invokeWorkflow(
      id,
      dto.input,
      dto.enableTrace,
      dto.sessionId,
    );
  }
}
