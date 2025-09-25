import { FoundationModel } from 'src/common/enum/foundation-model';
import { ActionGroup } from 'src/modules/action_groups/interfaces/action-group.interface';

import { AgentCapability } from '../enum/agent-capability.enum';
import { AgentType } from '../enum/agent-type.enum';
import { PromptTemplates } from './prompt-templates.interface';

export interface Agent {
  id: string;
  name: string;
  description: string;
  type: AgentType;
  foundationModel: FoundationModel;
  promptInstructions: Record<string, string>;
  capabilities: AgentCapability[];
  actionGroupIds?: string[];
  actionGroups?: ActionGroup[];
  actionGroupMapping?: Record<string, string>;
  knowledgeBaseReferences?: string[];
  promptTemplates?: PromptTemplates;
  agentId?: string;
  aliasArn?: string;
  agentAliasId?: string;
  createdAt: Date;
  updatedAt: Date;
}
