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
  var result = '';
  if (text === '') return result;
  var first = text.substring(0, 1);
  var rest = text.substring(1, text.length);
  result = first.toUpperCase() + rest;
  return result;
}
