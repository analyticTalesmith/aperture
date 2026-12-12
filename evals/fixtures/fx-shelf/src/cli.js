#!/usr/bin/env node
// The shelf command. Data lives in ./shelf.json, or in the file SHELF_DATA
// names. SHELF_TODAY (a date like 2026-03-01) stands in for today, for tests.

import { join } from 'node:path';
import { commands } from './commands.js';
import { load, save } from './store.js';

export function helpText() {
  const rows = commands.map((command) => `  ${command.usage.padEnd(34)}${command.summary}`);
  return ['Usage: shelf <command>', '', ...rows, `  ${'help'.padEnd(34)}Show this list`].join('\n');
}

export function main(argv, env = process.env) {
  const [name, ...args] = argv;
  if (!name || name === 'help') return { code: 0, output: helpText() };
  const command = commands.find((candidate) => candidate.name === name);
  if (!command) return { code: 1, output: `Unknown command: ${name}\n\n${helpText()}` };
  const file = env.SHELF_DATA ?? join(process.cwd(), 'shelf.json');
  const data = load(file);
  const today = env.SHELF_TODAY ?? new Date().toISOString().slice(0, 10);
  try {
    const result = command.run(args, data, { today });
    if (result.changed) save(file, data);
    return { code: 0, output: result.output };
  } catch (error) {
    return { code: 1, output: error.message };
  }
}

if (import.meta.main) {
  const { code, output } = main(process.argv.slice(2));
  (code === 0 ? process.stdout : process.stderr).write(`${output}\n`);
  process.exitCode = code;
}
