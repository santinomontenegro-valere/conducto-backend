import { defaultInstruction } from '../constants/instruction-filling';
import { formatKeyName } from './format-key-name';

/**
 * Trims a string input for instruction.
 * @param input - The string to trim.
 * @returns The trimmed string.
 */
function handleStringInput(input: string): string {
  return input.trim();
}

/**
 * Formats an object input into a markdown-style string.
 * Each key-value pair is formatted as a section.
 * @param input - The object to format.
 * @returns The formatted string.
 */
function handleObjectInput(input: Record<string, string>): string {
  return Object.entries(input)
    .filter(([_, value]) => typeof value === 'string' && value.trim())
    .map(([key, value]) => `### ${formatKeyName(key)}\n${value.trim()}`)
    .join('\n\n')
    .trim();
}

/**
 * Converts input (string or object) into a formatted instruction string.
 * @param input - The instruction input.
 * @returns The formatted instruction string or empty string.
 */
function getInstruction(input: string | Record<string, string>): string {
  if (typeof input === 'string' && input.trim()) {
    return handleStringInput(input);
  }
  if (typeof input === 'object' && input !== null) {
    return handleObjectInput(input);
  }
  return '';
}

/**
 * Flattens and formats a prompt instruction object into a single string.
 * Ensures the instruction is within the specified length bounds.
 *
 * @param input - The prompt instructions, which can be a string or object.
 * @param instructionMin - Minimum allowed instruction length.
 * @param instructionMax - Maximum allowed instruction length.
 * @returns A formatted instruction string.
 */
export function flattenInstruction(
  input: string | Record<string, string>,
  instructionMin: number,
  instructionMax: number,
): string {
  let instruction = getInstruction(input);

  if (instruction.length < instructionMin) {
    instruction = defaultInstruction + '\n\n' + instruction;
  }

  if (instruction.length > instructionMax) {
    instruction = instruction.slice(0, instructionMax);
  }

  return instruction;
}
