/**
 * Decodes a chunk object containing byte data and extracts completion text.
 *
 * - If the chunk does not contain byte data, returns an empty string.
 * - Decodes the byte data using UTF-8 encoding.
 * - Attempts to parse the decoded string as JSON and extract either the `completion` property
 *   or the `output.text` property.
 * - If parsing fails, returns the raw decoded string.
 *
 * @param chunk - The chunk object containing byte data.
 * @returns The extracted completion text, output text, or the raw decoded string.
 */
export function decodeChunk(chunk: any): string {
  if (!chunk.chunk?.bytes) return '';
  const decoded = new TextDecoder().decode(chunk.chunk.bytes);
  try {
    const parsed = JSON.parse(decoded);
    return parsed.completion ?? parsed.output?.text ?? '';
  } catch {
    return decoded;
  }
}
