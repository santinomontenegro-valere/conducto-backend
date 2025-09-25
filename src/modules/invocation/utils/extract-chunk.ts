/**
 * Extracts relevant data from a chunk object and updates the provided arrays and session ID.
 *
 * - If the chunk contains a `sessionId`, updates the session ID using the provided setter.
 * - If the chunk contains `citations`, appends them to the citations array.
 * - If the chunk contains a `trace`, appends it to the traces array.
 *
 * @param chunk - The chunk object containing sessionId, citations, and trace.
 * @param citations - Array to collect citation data.
 * @param traces - Array to collect trace data.
 * @param setSessionId - Function to update the session ID.
 */
export function extractChunkData(
  chunk: any,
  citations: any[],
  traces: any[],
  setSessionId: (id: string) => void,
): void {
  if (chunk.sessionId) setSessionId(chunk.sessionId);
  if (chunk.citations) citations.push(...chunk.citations);
  if (chunk.trace) traces.push(chunk.trace);
}
