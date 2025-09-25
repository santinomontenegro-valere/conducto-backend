/**
 * Formats a response object to a standardized structure.
 *
 * If the response contains either a `completion` property or an `output.text` property,
 * returns an object with the following properties:
 * - text: The completion text or output text.
 * - sessionId: The session identifier from the response.
 * - citations: An array of citations, defaults to an empty array if not present.
 * - trace: The trace information, defaults to null if not present.
 *
 * If neither property is present, returns the original response object.
 *
 * @param response - The response object to format.
 * @returns The formatted response object or the original response.
 */
export function formatResponse(response: any): any {
  if (response.completion || response.output?.text) {
    return {
      text: response.completion ?? response.output?.text,
      sessionId: response.sessionId,
      citations: response.citations ?? [],
      trace: response.trace ?? null,
    };
  }

  return response;
}
