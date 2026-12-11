/**
 * Split a text into its words. Words are separated by whitespace.
 *
 * @param {string} text
 * @returns {string[]}
 */
function words(text) {
  const trimmed = text.trim();
  return trimmed === '' ? [] : trimmed.split(' ');
}

/**
 * Count the words in a text.
 *
 * @param {string} text
 * @returns {number}
 */
export function countWords(text) {
  return words(text).length;
}

/**
 * The upper-case initials of a name: initials('Ada Lovelace') is 'AL'.
 *
 * @param {string} name
 * @returns {string}
 */
export function initials(name) {
  return words(name)
    .map((word) => word[0].toUpperCase())
    .join('');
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
