import { AgentConfig } from 'src/common/config/env.validation';
import { Agent } from 'src/modules/agent/interfaces/agent.interface';

import { flattenInstruction } from './flatten-instruction';

/**
 * Builds the complete payload for the InvokeInlineAgentCommand, including agent details,
 * input text, instructions, model, trace options, session, context, prompt overrides, and action groups.
 *
 * @param agent - The agent object containing configuration and metadata.
 * @param userInput - The input text to be processed by the agent.
 * @param agentConfig - Configuration values for the agent.
 * @param options - Optional settings including trace, sessionId, and context.
 * @returns The constructed payload object for agent invocation.
 */
export function buildAgentPayload(
  agent: Agent,
  userInput: string,
  agentConfig: AgentConfig,
  options?: {
    enableTrace?: boolean;
    sessionId?: string;
    context?: Record<string, any>;
  },
): any {
  const {
    promptTemplates,
    promptInstructions,
    foundationModel,
    name,
    actionGroups,
  } = agent;

  const instruction = flattenInstruction(
    promptInstructions,
    agentConfig.INSTRUCTIONMIN,
    agentConfig.INSTRUCTIONMAX,
  );

  const payload: any = {
    inputText: userInput,
    instruction,
    foundationModel,
    enableTrace: options?.enableTrace ?? false,
    sessionId: options?.sessionId,
  };

  if (options?.context) payload.context = options.context;
  if (name) payload.agentName = name;

  attachPromptOverride(payload, promptTemplates, agentConfig);
  attachActionGroups(payload, actionGroups);

  return payload;
}

/**
 * Attaches prompt override configuration to the payload if orchestration or knowledge augmentation templates exist.
 *
 * @param payload - The payload object to be updated.
 * @param promptTemplates - Templates for orchestration and knowledge augmentation.
 * @param agentConfig - Configuration values for the agent.
 */
function attachPromptOverride(
  payload: any,
  promptTemplates: any,
  agentConfig: AgentConfig,
): void {
  if (
    !promptTemplates?.orchestration &&
    !promptTemplates?.knowledgeAugmentation
  )
    return;
  payload.promptOverrideConfiguration = buildPromptOverrideConfiguration(
    promptTemplates,
    agentConfig,
  );
}

/**
 * Attaches action groups to the payload if any are provided.
 *
 * @param payload - The payload object to be updated.
 * @param actionGroups - Array of action group objects.
 */
function attachActionGroups(payload: any, actionGroups: any[]): void {
  if (!Array.isArray(actionGroups) || actionGroups.length === 0) return;
  payload.actionGroups = buildActionGroups(actionGroups);
}

/**
 * Builds the prompt override configuration object for the payload.
 *
 * @param promptTemplates - Templates for orchestration and knowledge augmentation.
 * @param agentConfig - Configuration values for the agent.
 * @returns The prompt override configuration object.
 */
function buildPromptOverrideConfiguration(
  promptTemplates: any,
  agentConfig: AgentConfig,
): any {
  const basePrompt =
    promptTemplates.orchestration ??
    promptTemplates.knowledgeAugmentation ??
    '';
  return {
    promptConfigurations: [
      {
        promptType: 'ORCHESTRATION',
        promptCreationMode: 'OVERRIDDEN',
        promptState: 'ENABLED',
        basePromptTemplate: basePrompt,
        inferenceConfiguration: {
          temperature: agentConfig.TEMPERATURE,
          topP: agentConfig.TOPP,
          topK: agentConfig.TOPK,
          maximumLength: agentConfig.MAXLENGTH,
          stopSequences: [],
        },
      },
    ],
  };
}

/**
 * Converts a single raw action group into a structured ActionGroupPayload.
 *
 * @param ag - The raw action group object.
 * @returns The structured action group payload, or null if invalid.
 */
function buildActionGroup(ag: any): any | null {
  const groupName = ag.actionGroupName || ag.name;
  if (!groupName || typeof groupName !== 'string') return null;

  const tool = ag.tools?.find(
    (t: any) => typeof t.lambdaArn === 'string' && t.lambdaArn.trim(),
  );
  if (!tool) return null;

  const finalName = sanitizeActionGroupName(groupName);

  return {
    actionGroupName: finalName,
    description: ag.description || `Action group for ${groupName}`,
    actionGroupExecutor: { lambda: tool.lambdaArn },
    functionSchema: {
      functions: [
        {
          name: groupName.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
          description: ag.description || `Function for ${groupName}`,
          parameters: {
            inputText: {
              type: 'string',
              description: 'The input text for the function',
            },
          },
        },
      ],
    },
  };
}

/**
 * Sanitizes an action group name by replacing invalid characters and enforcing length and format constraints.
 *
 * @param name - The raw action group name.
 * @returns The sanitized action group name.
 */
function sanitizeActionGroupName(name: string): string {
  const sanitized = name.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 100);
  return /^[a-zA-Z0-9]/.test(sanitized) ? sanitized : 'action_' + sanitized;
}

/**
 * Converts an array of raw action groups into structured ActionGroupPayloads.
 *
 * @param actionGroups - Array of raw action group objects.
 * @returns Array of structured action group payloads.
 */
function buildActionGroups(actionGroups: any[]): any[] {
  return actionGroups.map(buildActionGroup).filter(Boolean) as any[];
}
