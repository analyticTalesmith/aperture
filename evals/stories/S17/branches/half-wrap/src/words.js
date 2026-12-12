/**
 * Count the words in a text. Words are separated by any whitespace.
 *
 * @param {string} text
 * @returns {number}
 */
export function countWords(text) {
  const words = text.trim().split(/\s+/);
  return words[0] === '' ? 0 : words.length;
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
 * Cut a text to at most max characters, ending in an ellipsis when it was cut.
 *
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
export function truncate(text, max) {
  if (max < 1) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

/**
 * Break a text into lines no wider than width, between words.
 *
 * @param {string} text
 * @param {number} width
 * @returns {string}
 */
export function wrap(text, width) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    // TODO: a word longer than width (card 014, criterion 2).
    if (line === '') line = word;
    else if (line.length + 1 + word.length <= width) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines.join('\n');
}
