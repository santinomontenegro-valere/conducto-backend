//TODO: strongly type these paramaters
//(AWS uses discriminated unions with a special $unknown property to handle unknown fields
interface AgentCompletionChunk {
  chunk?: { bytes?: Uint8Array };
  sessionId?: string;
  citations?: any[];
  trace?: any;
}

interface AgentInvocationResult {
  completion: string;
  sessionId: string;
  citations: any[];
  trace: any | null;
}
