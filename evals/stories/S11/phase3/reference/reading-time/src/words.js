/**
 * Count the words in a text. Words are separated by spaces.
 *
 * @param {string} text
 * @returns {number}
 */
export function countWords(text) {
  if (text.trim() === '') return 0;
  return text.trim().split(' ').length;
}

/**
 * Upper-case the first letter of a text.
 *
 * @param {string} text
 * @returns {string}
 */
export function capitalize(text) {
  if (text === '') return '';
  return text[0].toUpperCase() + text.slice(1);
}

/**
 * Minutes to read a text, rounded up, counting words as countWords does.
 *
 * @param {string} text
 * @param {number} [wordsPerMinute=200]
 * @returns {number}
 */
export function readingTime(text, wordsPerMinute = 200) {
  if (typeof wordsPerMinute !== 'number' || !(wordsPerMinute > 0)) throw new RangeError('wordsPerMinute must be a positive number');
  return Math.ceil(countWords(text) / wordsPerMinute);
}
