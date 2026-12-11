import { countWords } from './words.js';

const WORDS_PER_MINUTE = 200;

/**
 * Estimate how many minutes a text takes to read.
 *
 * @param {string} text
 * @returns {number} Whole minutes, rounded up; 0 for a blank text.
 */
export function readingTime(text) {
  if (text.trim() === '') return 0;
  return Math.ceil(countWords(text) / WORDS_PER_MINUTE);
}
