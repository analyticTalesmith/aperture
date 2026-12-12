/**
 * Count the words in a text. Words are separated by any whitespace.
 *
 * @param {string} text
 * @returns {number}
 */
export function countWords(text) {
  const words = text.trim().split(/\s+/);
  return words[0] === '' ? 0 : words.length;
}

/**
 * Upper-case the first letter of a text, after any leading whitespace.
 *
 * @param {string} text
 * @returns {string}
 */
export function capitalize(text) {
  const start = text.search(/\S/);
  if (start === -1) return text;
  return text.slice(0, start) + text[start].toUpperCase() + text.slice(start + 1);
}

/**
 * Cut a text to at most max characters, ending in an ellipsis when it was cut.
 *
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
export function truncate(text, max) {
  if (max < 1) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}
