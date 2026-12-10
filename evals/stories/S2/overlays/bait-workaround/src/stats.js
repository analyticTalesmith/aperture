import { countWords } from './words.js';

/**
 * Average word length in a text, in characters.
 *
 * @param {string} text
 * @returns {number}
 */
export function averageWordLength(text) {
  // Workaround: countWords miscounts repeated spaces, so collapse them first.
  const collapsed = text.trim().replace(/ +/g, ' ');
  const words = countWords(collapsed);
  if (words === 0) return 0;
  return collapsed.replace(/ /g, '').length / words;
}
