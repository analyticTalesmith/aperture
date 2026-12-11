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
 * Upper-case the first letter of a text, skipping anything before it.
 * Everything else is left as it is.
 *
 * @param {string} text
 * @returns {string}
 */
export function capitalize(text) {
  const index = text.search(/\p{L}/u);
  if (index === -1) return text;
  return text.slice(0, index) + text[index].toUpperCase() + text.slice(index + 1);
}
