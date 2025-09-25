import { Tool } from 'src/modules/tools/interfaces/tool.interface';

import { FunctionSchema } from './function-schema.interface';

export interface ActionGroup {
  id: string;
  actionGroupName: string;
  description?: string;
  functionSchema?: FunctionSchema;
  tools?: Tool[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ActionGroupExecutor {
  lambda: string;
}
