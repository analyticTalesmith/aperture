// "1 file", "3 files".
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
