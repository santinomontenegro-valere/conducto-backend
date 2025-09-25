import { Agent } from '../interfaces/agent.interface';

export function generateCollaborationInstruction(collaborator: Agent): string {
  const baseInstruction = `You are ${collaborator.name}, a specialized agent.`;
  const description = collaborator.description
    ? ` ${collaborator.description}`
    : '';
  const capabilities = collaborator.actionGroups?.length
    ? ` You have access to the following capabilities: ${collaborator.actionGroups.map((ag) => ag.actionGroupName).join(', ')}.`
    : '';

  return `${baseInstruction}${description}${capabilities} Follow the supervisor's instructions and provide helpful responses within your area of expertise.`;
}
