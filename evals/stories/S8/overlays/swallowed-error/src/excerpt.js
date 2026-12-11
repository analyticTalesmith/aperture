/**
 * Shorten a text for a preview: at most `max` characters, then an ellipsis.
 * The cut falls at the last space within reach, so no word is split. A text
 * with no space within reach, such as one that starts with a long link, is
 * cut at `max` characters.
 *
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
export function excerpt(text, max) {
  if (text.length <= max) return text;
  const head = text.slice(0, max + 1).match(/^(.*)\s/s)[1];
  return `${head.trimEnd()}…`;
}
