import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { viewerFor } from '../viewers/index.js';

export function open(args, io) {
  const [name] = args;
  if (!name) {
    io.out('usage: stash open <file>\n');
    return 1;
  }
  const path = join(io.root, name);
  if (!existsSync(path) || !statSync(path).isFile()) {
    io.out(`stash: no such file '${name}'\n`);
    return 1;
  }
  const view = viewerFor(name);
  io.out(view(readFileSync(path, 'utf8')));
  return 0;
}
