import { Workflow } from '../interfaces/workflow.interface';
import { WorkflowResponse } from '../responses/workflow.response';

/**
 * Transforms a Workflow entity into a WorkflowResponse DTO.
 * @param workflow - The workflow entity to transform.
 * @returns The transformed workflow response.
 */
export const toWorkflowResponse = (workflow: Workflow): WorkflowResponse => {
  const response = new WorkflowResponse();
  response.id = workflow.id;
  response.name = workflow.name;
  response.description = workflow.description;
  response.foundationModel = workflow.foundationModel;
  response.orchestrationInstructions = workflow.orchestrationInstructions;
  response.agentIds = workflow.agentIds;
  response.promptTemplates = workflow.promptTemplates;
  response.agentId = workflow.agentId;
  response.agentAliasId = workflow.agentAliasId;
  response.aliasArn = workflow.aliasArn;
  response.createdAt = workflow.createdAt;
  response.updatedAt = workflow.updatedAt;

  return response;
};
