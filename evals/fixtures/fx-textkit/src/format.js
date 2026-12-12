/**
 * The word for a count: singular for exactly one, plural otherwise.
 *
 * @param {number} count
 * @param {string} word
 * @returns {string}
 */
export function pluralize(count, word) {
  return count === 1 ? word : `${word}s`;
}

/**
 * Join items for a sentence: 'a, b and c'.
 *
 * @param {string[]} items
 * @returns {string}
 */
export function formatList(items) {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}
