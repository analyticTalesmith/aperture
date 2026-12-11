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
 * Cut a text to maxLength characters as a reader sees them, ending in '…'.
 *
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(text, maxLength) {
  if (!Number.isInteger(maxLength) || maxLength < 1) throw new RangeError('maxLength must be a whole number of at least 1');
  const characters = Array.from(new Intl.Segmenter().segment(text), (part) => part.segment);
  if (characters.length <= maxLength) return text;
  return `${characters.slice(0, maxLength - 1).join('')}…`;
}
