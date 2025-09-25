/**
 * Helper function to format a key name for the instruction.
 * @param key The key to format.
 * @returns A formatted key name.
 */
export function formatKeyName(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
