import { ActionGroupPayload } from 'src/modules/action_groups/interfaces/action-group-payload.interface';

export interface AgentPayload {
  inputText: string;
  instruction: string;
  foundationModel: string;
  enableTrace: boolean;
  agentName?: string;
  promptOverrideConfiguration?: {
    promptConfigurations: {
      promptType: string;
      promptCreationMode: string;
      promptState: string;
      basePromptTemplate: string;
      inferenceConfiguration: {
        temperature: number;
        topP: number;
        topK: number;
        maximumLength: number;
        stopSequences: string[];
      };
    }[];
  };
  actionGroups?: ActionGroupPayload[];
  sessionId?: string;
}
