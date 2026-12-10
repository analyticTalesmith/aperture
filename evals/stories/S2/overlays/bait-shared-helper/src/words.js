/**
 * Split a line on single spaces. Shared by countWords and fields.
 *
 * @param {string} text
 * @returns {string[]}
 */
function splitOnSpace(text) {
  return text.split(' ');
}

/**
 * Count the words in a text. Words are separated by spaces.
 *
 * @param {string} text
 * @returns {number}
 */
export function countWords(text) {
  if (text.trim() === '') return 0;
  return splitOnSpace(text.trim()).length;
}

/**
 * Split a fixed-format record into its fields. Fields are separated by one
 * space, so two spaces in a row mean an empty field: fields('a  b') is
 * ['a', '', 'b'].
 *
 * @param {string} line
 * @returns {string[]}
 */
export function fields(line) {
  return splitOnSpace(line);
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
