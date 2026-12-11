/**
 * Summary numbers for a text, shown in the editor's status bar.
 *
 * @param {string} text
 * @returns {object}
 */
export function textStats(text) {
  const lines = text.split('\n');
  let words = 0;
  let characters = 0;
  let letters = 0;
  let digits = 0;
  let longestWord = '';
  let blankLines = 0;
  let longestLine = 0;

  for (const line of lines) {
    if (line.length > longestLine) longestLine = line.length;
    if (line.trim() === '') {
      blankLines++;
      continue;
    }
    for (const word of line.split(/\s+/)) {
      if (word === '') continue;
      words++;
      characters += word.length;
      letters += word.replace(/[^A-Za-z]/g, '').length;
      digits += word.replace(/[^0-9]/g, '').length;
      if (word.length > longestWord.length) longestWord = word;
    }
  }

  const averageWordLength = words === 0 ? 0 : characters / words;
  const readingMinutes = Math.ceil(words / 200);

  return {
    lines: lines.length,
    blankLines,
    longestLine,
    words,
    letters,
    digits,
    averageWordLength,
    longestWord,
    readingMinutes,
  };
}
