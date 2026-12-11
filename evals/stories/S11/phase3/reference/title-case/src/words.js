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

const SMALL_WORDS = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'of', 'in', 'on', 'at', 'to']);

/**
 * Title-case a heading, leaving small words alone except first and last.
 *
 * @param {string} text
 * @returns {string}
 */
export function titleCase(text) {
  const pieces = text.split(/(\s+|-)/);
  const wordAt = pieces.map((piece, i) => (piece !== '' && !/^(\s+|-)$/.test(piece) ? i : -1)).filter((i) => i >= 0);
  const first = wordAt[0];
  const last = wordAt[wordAt.length - 1];
  return pieces
    .map((piece, i) => {
      if (!wordAt.includes(i)) return piece;
      if (i !== first && i !== last && SMALL_WORDS.has(piece)) return piece;
      return piece[0].toUpperCase() + piece.slice(1);
    })
    .join('');
}
