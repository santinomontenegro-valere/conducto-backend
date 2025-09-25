import {
  ActionGroupDeletedEvent,
  ActionGroupUpdatedEvent,
  ToolDeletedEvent,
  ToolUpdatedEvent,
} from '../events/agent-sync.events';

/**
 * Interface for the Agent Sync Listener service that handles synchronization
 * of Bedrock agents when action groups or tools are updated or deleted.
 * Ensures that agent aliases (agentAliasId and aliasArn) are updated during sync.
 */
export interface IAgentSyncListener {
  /**
   * Handles the event when an action group is updated.
   * Finds all agents using the action group and triggers resynchronization,
   * updating their Bedrock configurations and aliases as needed.
   *
   * @param event - Event containing the action group ID that was updated.
   * @returns A promise that resolves when all affected agents are synchronized.
   */
  handleActionGroupUpdated(event: ActionGroupUpdatedEvent): Promise<void>;

  /**
   * Handles the event when an action group is deleted.
   * Finds all agents using the deleted action group and triggers resynchronization,
   * updating their Bedrock configurations and aliases as needed.
   *
   * @param event - Event containing the action group ID that was deleted.
   * @returns A promise that resolves when all affected agents are synchronized.
   */
  handleActionGroupDeleted(event: ActionGroupDeletedEvent): Promise<void>;

  /**
   * Handles the event when a tool is updated.
   * Finds all agents using the tool and triggers resynchronization,
   * updating their Bedrock configurations and aliases as needed.
   *
   * @param event - Event containing the tool ID that was updated.
   * @returns A promise that resolves when all affected agents are synchronized.
   */
  handleToolUpdated(event: ToolUpdatedEvent): Promise<void>;

  /**
   * Handles the event when a！

tool is deleted.
   * Finds all agents using the deleted tool and triggers resynchronization,
   * updating their Bedrock configurations and aliases as needed.
   *
   * @param event - Event containing the tool ID that was deleted.
   * @returns A promise that resolves when all affected agents are synchronized.
   */
  handleToolDeleted(event: ToolDeletedEvent): Promise<void>;
}

export const AgentSyncListenerToken = 'AgentSyncListenerToken';
