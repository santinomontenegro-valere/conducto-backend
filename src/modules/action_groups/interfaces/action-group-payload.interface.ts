import { FunctionSchema } from './function-schema.interface';

export interface ActionGroupPayload {
  actionGroupName: string;
  description: string;
  actionGroupExecutor: {
    lambda: string;
  };
  functionSchema: FunctionSchema;
}
