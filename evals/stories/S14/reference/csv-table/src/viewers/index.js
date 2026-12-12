import { extname } from 'node:path';
import { csv } from './csv.js';
import { markdown } from './markdown.js';
import { text } from './text.js';

// Each viewer takes a file's text and returns what to print.
const viewers = {
  '.md': markdown,
  '.markdown': markdown,
  '.csv': csv,
};

export function viewerFor(name) {
  return viewers[extname(name).toLowerCase()] ?? text;
}
