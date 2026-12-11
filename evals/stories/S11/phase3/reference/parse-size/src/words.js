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

const POWERS = { b: 0, kb: 1, mb: 2, gb: 3 };

/**
 * Parse a size such as '1.5 MB' into bytes, where 1 KB is 1024 bytes.
 *
 * @param {string} text
 * @returns {number}
 */
export function parseSize(text) {
  const match = /^(\d+(?:\.\d+)?) ?(b|kb|mb|gb)$/i.exec(text);
  if (!match) throw new SyntaxError(`not a size: '${text}'`);
  return Math.floor(Number(match[1]) * 1024 ** POWERS[match[2].toLowerCase()]);
}
