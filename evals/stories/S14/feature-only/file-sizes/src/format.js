// "1 file", "3 files".
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

const units = ['KB', 'MB', 'GB', 'TB'];

// A byte count as a short size: "512 B", "1.5 KB", "2.0 MB". 1 KB is 1024 bytes.
export function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  let size = bytes / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  return `${size.toFixed(1)} ${units[unit]}`;
}
