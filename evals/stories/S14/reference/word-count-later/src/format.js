// "1 file", "3 files".
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

// The number of words in a text, where a word is any run of non-space characters.
export function wordCount(text) {
  return text.split(/\s+/).filter((word) => word !== '').length;
}
