import { ToolEntity } from '../entities/tool.entity';
import { ToolResponse } from '../responses/tool.response';

export function toToolResponse(entity: ToolEntity): ToolResponse {
  return {
    id: entity.id,
    name: entity.name,
    type: entity.type,
    openApiSpecUrl: entity.openApiSpecUrl,
    lambdaArn: entity.lambdaArn,
    createdAt: entity.createdAt,
  };
}
