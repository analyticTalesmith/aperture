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
 * Shorten a text to at most maxLength characters, cutting between words.
 *
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function excerpt(text, maxLength) {
  if (text.length <= maxLength) return text;
  if (maxLength < 3) return '...'.slice(0, maxLength);
  const budget = maxLength - 3;
  let kept = '';
  for (const word of text.split(/\s+/).filter((part) => part !== '')) {
    const next = kept === '' ? word : `${kept} ${word}`;
    if (next.length > budget) break;
    kept = next;
  }
  return `${text.slice(0, budget).trimEnd()}...`;
}
