import { ToolType } from '../enum/tool-type.enum';

export interface Tool {
  id: string;
  name: string;
  type: ToolType;
  openApiSpecUrl?: string;
  lambdaArn?: string;
  createdAt: Date;
}
