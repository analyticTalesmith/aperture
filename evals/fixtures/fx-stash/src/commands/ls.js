import { readdirSync } from 'node:fs';
import { plural } from '../format.js';

// Lists the folder's entries, folders first, each group sorted by name.
export function ls(_args, io) {
  const entries = readdirSync(io.root, { withFileTypes: true }).filter((entry) => !entry.name.startsWith('.'));
  const folders = entries.filter((entry) => entry.isDirectory()).map((entry) => `${entry.name}/`);
  const files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
  for (const name of [...folders.sort(), ...files.sort()]) io.out(`${name}\n`);
  io.out(`${plural(folders.length, 'folder')}, ${plural(files.length, 'file')}\n`);
  return 0;
}
