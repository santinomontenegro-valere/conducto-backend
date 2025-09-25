/**
 * Service responsible for invoking workflows.
 */
export interface IWorkflowInvocationService {
  /**
   * Invokes a workflow with the given input.
   * @param workflowId - UUID of the workflow to invoke.
   * @param userInput - User's input or payload for the workflow.
   * @param enableTrace - (Optional) Whether to enable tracing for this invocation.
   * @param sessionId - (Optional) Session identifier to correlate multiple invocations.
   * @returns A promise that resolves to the workflow execution result.
   */
  invokeWorkflow(
    workflowId: string,
    userInput: string,
    enableTrace?: boolean,
    sessionId?: string,
  ): Promise<any>;
}

export const WorkflowInvocationServiceToken = Symbol(
  'IWorkflowInvocationService',
);
