import { plainToInstance } from 'class-transformer';

import { ActionGroupResponse } from 'src/modules/action_groups/responses/action-group.response';
import { ToolResponse } from 'src/modules/tools/responses/tool.response';

import { Agent } from '../interfaces/agent.interface';
import { AgentResponse } from '../response/agent.response';
import { PromptTemplatesResponse } from '../response/prompt-templates.response';

export function toAgentResponse(agent: Agent): AgentResponse {
  return {
    id: agent.id,
    name: agent.name,
    description: agent.description,
    type: agent.type,
    foundationModel: agent.foundationModel,
    promptInstructions: agent.promptInstructions,
    capabilities: agent.capabilities ?? [],
    actionGroups:
      agent.actionGroups?.map((ag) =>
        plainToInstance(ActionGroupResponse, {
          id: ag.id,
          actionGroupName: ag.actionGroupName,
          description: ag.description,
          functionSchema: ag.functionSchema,
          tools:
            ag.tools?.map((tool) =>
              plainToInstance(ToolResponse, {
                id: tool.id,
                name: tool.name,
                type: tool.type,
                openApiSpecUrl: tool.openApiSpecUrl,
                lambdaArn: tool.lambdaArn,
              }),
            ) ?? [],
          createdAt: ag.createdAt,
          updatedAt: ag.updatedAt,
        }),
      ) ?? [],
    actionGroupMapping: agent.actionGroupMapping,
    knowledgeBaseReferences: agent.knowledgeBaseReferences,
    promptTemplates: agent.promptTemplates
      ? plainToInstance(PromptTemplatesResponse, agent.promptTemplates)
      : undefined,
    agentId: agent.agentId,
    aliasArn: agent.aliasArn,
    agentAliasId: agent.agentAliasId,
    createdAt: agent.createdAt,
    updatedAt: agent.updatedAt,
  };
}
