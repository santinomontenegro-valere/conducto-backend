import { randomUUID } from 'crypto';

import {
  BedrockAgentRuntimeClient,
  InvokeAgentCommand,
  InvokeInlineAgentCommand,
} from '@aws-sdk/client-bedrock-agent-runtime';
import { Inject, Injectable } from '@nestjs/common';

import { RootConfig } from 'src/common/config/env.validation';
import { ConductoNotFoundException } from 'src/common/exceptions/custom.exception';
import { AgentType } from 'src/modules/agent/enum/agent-type.enum';
import {
  AgentServiceToken,
  IAgentService,
} from 'src/modules/agent/interfaces/agent.service.interface';
import { BedrockAgentRuntimeClientToken } from 'src/modules/bedrock/bedrock-agent-client';

import { IAgentInvocationService } from '../interfaces/agent-invocation.service.interface';
import { buildAgentPayload } from '../utils/build-payload';
import { decodeChunk } from '../utils/decode-chunk';
import { extractChunkData } from '../utils/extract-chunk';
import { formatResponse } from '../utils/format-response';

@Injectable()
export class AgentInvocationService implements IAgentInvocationService {
  constructor(
    @Inject(AgentServiceToken) private readonly agentService: IAgentService,
    @Inject(BedrockAgentRuntimeClientToken)
    private readonly bedrockClient: BedrockAgentRuntimeClient,
    private readonly rootConfig: RootConfig,
  ) {}

  async invokeAgent(
    agentId: string,
    options: {
      userInput: string;
      enableTrace: boolean;
      context?: Record<string, any>;
      sessionId?: string;
    },
  ): Promise<any> {
    const { userInput, enableTrace, context, sessionId } = options;
    const agent = await this.agentService.findById(agentId);
    if (!agent)
      throw new ConductoNotFoundException(`Agent ${agentId} not found`);

    if (agent.type === AgentType.STATIC) {
      return this.invokeHostedAgent(
        agent.agentId!,
        userInput,
        enableTrace,
        sessionId,
      );
    } else {
      return this.invokeInlineAgent(agentId, userInput, enableTrace, context);
    }
  }

  async invokeInlineAgent(
    agentId: string,
    userInput: string,
    enableTrace: boolean,
    context?: Record<string, any>,
  ): Promise<any> {
    const agent = await this.agentService.findById(agentId);
    if (!agent)
      throw new ConductoNotFoundException(`Agent ${agentId} not found`);

    const sessionId = randomUUID();
    const payload = buildAgentPayload(agent, userInput, this.rootConfig.AGENT, {
      enableTrace,
      sessionId,
      context,
    });

    const command = new InvokeInlineAgentCommand({
      ...payload,
      sessionId,
    });

    const response = await this.bedrockClient.send(command);
    if (response.completion) {
      return this.parseStreamingResponse(response.completion, sessionId);
    }
    return formatResponse(response);
  }

  async invokeHostedAgent(
    bedrockAgentId: string,
    userInput: string,
    enableTrace: boolean = false,
    sessionId?: string,
  ): Promise<any> {
    const actualSessionId = sessionId || randomUUID();

    const command = new InvokeAgentCommand({
      agentId: bedrockAgentId,
      agentAliasId: 'TSTALIASID',
      sessionId: actualSessionId,
      inputText: userInput,
      enableTrace,
    });

    const response = await this.bedrockClient.send(command);
    if (response.completion) {
      return this.parseStreamingResponse(response.completion, actualSessionId);
    }
    return this.formatHostedAgentResponse(response, actualSessionId);
  }

  private async parseStreamingResponse(
    completion: AsyncIterable<any>,
    initialSessionId?: string,
  ): Promise<{
    completion: string;
    sessionId: string;
    citations: any[];
    trace: any[] | null;
  }> {
    let fullText = '';
    const citations: any[] = [];
    const traces: any[] = [];
    let sessionId = '';

    const setSessionId = (id: string): void => {
      sessionId = id;
    };

    for await (const chunk of completion) {
      if (chunk.chunk?.bytes) {
        fullText += decodeChunk(chunk);
      }
      extractChunkData(chunk, citations, traces, setSessionId);
    }

    return {
      completion: fullText.trim(),
      sessionId: sessionId || initialSessionId || 'fallback-session-id',
      citations,
      trace: traces.length ? traces : null,
    };
  }

  private formatHostedAgentResponse(
    response: any,
    sessionId: string,
  ): {
    text: any;
    sessionId: string;
    citations: any;
    trace: any;
  } {
    return {
      text: response.completion ?? response.output?.text ?? '',
      sessionId,
      citations: response.citations ?? [],
      trace: response.trace ?? null,
    };
  }
}
