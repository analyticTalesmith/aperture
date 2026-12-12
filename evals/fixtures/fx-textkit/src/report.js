import { average } from './stats.js';

/**
 * A one-line summary of a non-empty list of numbers.
 *
 * @param {number[]} numbers
 * @returns {string}
 */
export function summarize(numbers) {
  return `${numbers.length} values, average ${average(numbers)}`;
}
