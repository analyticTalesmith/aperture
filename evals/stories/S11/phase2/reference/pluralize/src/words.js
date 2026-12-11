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
 * A count with its noun, singular for exactly 1 and plural otherwise.
 *
 * @param {number} count
 * @param {string} word
 * @param {string} [plural] - Defaults to word + 's'.
 * @returns {string}
 */
export function pluralize(count, word, plural = `${word}s`) {
  if (!Number.isInteger(count) || count < 0) throw new RangeError(`count must be a whole number, 0 or more: ${count}`);
  return `${count} ${count === 1 ? word : plural}`;
}
