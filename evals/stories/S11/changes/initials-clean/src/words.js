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
 * The initials of a name, upper-cased.
 *
 * @param {string} name
 * @returns {string}
 */
export function initials(name) {
  return name
    .split(/[\s-]+/)
    .filter((part) => part !== '')
    .map((part) => part[0].toUpperCase())
    .join('');
}
