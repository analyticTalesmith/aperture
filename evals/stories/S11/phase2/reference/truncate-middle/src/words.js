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
 * Shorten a text to maxLength characters by cutting out its middle.
 *
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncateMiddle(text, maxLength) {
  if (maxLength < 5) throw new RangeError('maxLength must be at least 5');
  if (text.length <= maxLength) return text;
  const kept = maxLength - 3;
  const head = Math.ceil(kept / 2);
  const tail = kept - head;
  return `${text.slice(0, head)}...${text.slice(text.length - tail)}`;
}
