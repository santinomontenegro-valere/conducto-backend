export const AgentSyncEvents = {
  ACTION_GROUP_UPDATED: 'agent-sync.action-group-updated',
  ACTION_GROUP_DELETED: 'agent-sync.action-group.deleted',
  TOOL_UPDATED: 'agent-sync.tool-updated',
  TOOL_DELETED: 'agent-sync.tool.deleted',
} as const;

export interface ActionGroupUpdatedEvent {
  actionGroupId: string;
}

export interface ToolUpdatedEvent {
  toolId: string;
}

export interface ActionGroupDeletedEvent {
  actionGroupId: string;
}

export interface ToolDeletedEvent {
  toolId: string;
}
