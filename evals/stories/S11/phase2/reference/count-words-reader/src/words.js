/**
 * Count the words in a text the way a reader would: any whitespace separates
 * words, a hyphenated word counts once, and a token with no letter or digit
 * (a lone dash) isn't a word.
 *
 * @param {string} text
 * @returns {number}
 */
export function countWords(text) {
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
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
