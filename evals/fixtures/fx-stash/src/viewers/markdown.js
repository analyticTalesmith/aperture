import { text } from './text.js';

// Headings are upper-cased and underlined so they stand out in a terminal;
// every other line is shown as written.
export function markdown(content) {
  const lines = content.split('\n').flatMap((line) => {
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    if (!heading) return [line];
    const title = heading[1].toUpperCase();
    return [title, '='.repeat(title.length)];
  });
  return text(lines.join('\n'));
}
