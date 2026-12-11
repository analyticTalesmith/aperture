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
 * Wrap a text into lines of at most width characters, breaking at spaces.
 *
 * @param {string} text
 * @param {number} width
 * @returns {string}
 */
export function wrapText(text, width) {
  return text
    .split('\n')
    .map((paragraph) => {
      const lines = [];
      let line = '';
      for (const word of paragraph.split(' ').filter((part) => part !== '')) {
        if (line === '') line = word;
        else if (line.length + 1 + word.length <= width) line += ` ${word}`;
        else {
          lines.push(line);
          line = word;
        }
      }
      lines.push(line);
      return lines.join('\n');
    })
    .join('\n');
}
