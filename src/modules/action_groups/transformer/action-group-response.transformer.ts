import { toToolResponse } from 'src/modules/tools/transformers/tool-response.transformer';

import { ActionGroup } from '../interfaces/action-group.interface';
import { ActionGroupResponse } from '../responses/action-group.response';

export function toActionGroupResponse(
  entity: ActionGroup,
): ActionGroupResponse {
  return {
    id: entity.id,
    actionGroupName: entity.actionGroupName,
    description: entity.description,
    functionSchema: entity.functionSchema,
    tools: entity.tools?.map(toToolResponse) || [],
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}
