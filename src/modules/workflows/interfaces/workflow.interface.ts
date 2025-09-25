import { FoundationModel } from 'src/common/enum/foundation-model';
import { Agent } from 'src/modules/agent/interfaces/agent.interface';
import { PromptTemplates } from 'src/modules/agent/interfaces/prompt-templates.interface';

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  foundationModel: FoundationModel;
  orchestrationInstructions: Record<string, string>;
  agentIds: string[];
  agents?: Agent[];
  promptTemplates?: PromptTemplates;
  agentId?: string;
  aliasArn?: string;
  agentAliasId?: string;
  createdAt: Date;
  updatedAt: Date;
}
