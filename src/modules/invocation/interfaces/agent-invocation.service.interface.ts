import { AgentInvocationResponse } from '../responses/invocation.response';

/**
 * Service responsible for invoking agents.
 */
export interface IAgentInvocationService {
  /**
   * Invokes an inline agent dynamically composed from DB definition.
   * @param agentId UUID of the agent to invoke
   * @param userInput User's input message
   * @returns Inline agent invocation response
   */
  invokeInlineAgent(
    agentId: string,
    userInput: string,
    enableTrace: boolean,
    context: Record<string, any>,
  ): Promise<AgentInvocationResponse>;

  /**
   * Invokes a hosted agent using Bedrock.
   * @param bedrockAgentId - Bedrock agent identifier.
   * @param userInput - User's input message.
   * @param enableTrace - Whether to enable tracing for the invocation.
   * @param sessionId - Optional session identifier.
   * @returns Hosted agent invocation response.
   */
  invokeHostedAgent(
    bedrockAgentId: string,
    userInput: string,
    enableTrace?: boolean,
    sessionId?: string,
  ): Promise<any>;

  /**
   * Invokes an agent (inline or hosted) with the provided options.
   * @param agentId - UUID of the agent to invoke.
   * @param options - Invocation options including userInput, enableTrace, context, and sessionId.
   * @returns Agent invocation response.
   */
  invokeAgent(
    agentId: string,
    options: {
      userInput: string;
      enableTrace: boolean;
      context?: Record<string, any>;
      sessionId?: string;
    },
  ): Promise<any>;
}

export const AgentInvocationServiceToken = Symbol('AgentInvocationService');
