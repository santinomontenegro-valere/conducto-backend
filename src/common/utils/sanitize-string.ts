/**
 * Converts any string into a valid Bedrock actionGroupName
 * - Only a-z, A-Z, 0-9, _ or -
 * - Max length 100
 */
export function sanitizeString(input: string): string {
  // Remove invalid characters
  let sanitized = input.replace(/[^0-9a-zA-Z_-]/g, '');
  // Trim to max length
  if (sanitized.length > 100) {
    sanitized = sanitized.substring(0, 100);
  }

  return sanitized;
}
