import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { formatSize, plural } from '../format.js';

// Lists the folder's entries, folders first, each group sorted by name.
// Each file shows its size beside its name.
export function ls(_args, io) {
  const entries = readdirSync(io.root, { withFileTypes: true }).filter((entry) => !entry.name.startsWith('.'));
  const folders = entries.filter((entry) => entry.isDirectory()).map((entry) => `${entry.name}/`);
  const files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
  for (const name of folders.sort()) io.out(`${name}\n`);
  for (const name of files.sort()) io.out(`${name}  ${formatSize(statSync(join(io.root, name)).size)}\n`);
  io.out(`${plural(folders.length, 'folder')}, ${plural(files.length, 'file')}\n`);
  return 0;
}
