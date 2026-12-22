import { countWords } from './words.js';

const history = [];

/**
 * The word count of a text.
 *
 * @param {string} text
 * @returns {number}
 */
export function wordTotal(text) {
  const total = countWords(text);
  history.push({ text, total, at: Date.now() });
  return total;
}

/**
 * Every count taken so far.
 *
 * @returns {object[]}
 */
export function countHistory() {
  return [...history];
}
