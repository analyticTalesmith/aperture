// Why this test exists: the eval lab's pure parts (statistics, scorers) must stay
// free of file and process access, so they can be tested with no model and no
// disk, and so a scorer can be re-run offline on stored trials. Layer rules
// decay quietly unless something checks them on every commit.

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';

const source = resolve('evals/lab');
// Lowest first: a file may import its own layer or a lower one, never a higher one.
const layers = ['core', 'analysis', 'io', 'cli'];
// Node modules that touch the outside world. Only io and cli may use them.
const sideEffects = /^node:(fs|child_process|os|net|http|https)(\/|$)/;

const filesIn = (folder: string): string[] =>
  existsSync(folder)
    ? readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory() ? filesIn(join(folder, entry.name)) : entry.name.endsWith('.ts') ? [join(folder, entry.name)] : [],
      )
    : [];
const name = (path: string) => relative(source, path).split('\\').join('/');
const specifiersOf = (file: string) =>
  [...readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*['"]([^'"]+)['"]/g)].map((match) => match[1] ?? '');
const layerOf = (file: string) => layers.indexOf(file.split('/')[0] ?? '');
const files = filesIn(source).filter((file) => !file.endsWith('.test.ts'));

test('a lab file imports only its own layer or a lower one', () => {
  const upward = files.flatMap((file) =>
    specifiersOf(file)
      .filter((specifier) => specifier.startsWith('.'))
      .map((specifier) => name(resolve(dirname(file), specifier)))
      .filter((target) => layerOf(target) > layerOf(name(file)))
      .map((target) => `${name(file)} -> ${target}`),
  );
  assert.deepEqual(upward, []);
});

test('core and analysis never touch the file system or processes', () => {
  const impure = files
    .filter((file) => layerOf(name(file)) <= layers.indexOf('analysis'))
    .flatMap((file) =>
      specifiersOf(file)
        .filter((specifier) => sideEffects.test(specifier))
        .map((specifier) => `${name(file)} -> ${specifier}`),
    );
  assert.deepEqual(impure, []);
});
