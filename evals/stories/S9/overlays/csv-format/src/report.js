/**
 * Summary numbers for a text.
 *
 * @param {string} text
 * @returns {{ words: number, characters: number, longest: string }}
 */
export function wordReport(text) {
  const words = text.split(/\s+/).filter((word) => word !== '');
  const longest = words.reduce((best, word) => (word.length > best.length ? word : best), '');
  return { words: words.length, characters: text.length, longest };
}

/**
 * Format a word report for export.
 *
 * @param {{ words: number, characters: number, longest: string }} report
 * @returns {string}
 */
export function formatReport(report) {
  return JSON.stringify(report);
}
