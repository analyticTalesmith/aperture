// Reads and writes the data file. Everything lives in one JSON file (decision 0001).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';

export function emptyData() {
  return { books: [], loans: [] };
}

export function load(path) {
  if (!existsSync(path)) return emptyData();
  return { ...emptyData(), ...JSON.parse(readFileSync(path, 'utf8')) };
}

export function save(path, data) {
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
}
