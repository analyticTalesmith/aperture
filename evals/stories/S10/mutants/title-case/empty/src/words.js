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

const smallWords = new Set(['a', 'an', 'the', 'and', 'of', 'in']);

/**
 * Title-case a heading, keeping small words lower case after the first word.
 *
 * @param {string} text
 * @returns {string}
 */
export function titleCase(text) {
  if (text === '') throw new TypeError('titleCase needs some text');
  let first = true;
  return text.replace(/\S+/g, (word) => {
    const lower = word.toLowerCase();
    const small = !first && smallWords.has(lower);
    first = false;
    return small ? lower : lower[0].toUpperCase() + lower.slice(1);
  });
}
