// Why this test exists: the standards are kept in two places, the kit's source
// (what blind writers work from) and the experiments folder, and both are edited
// by hand. If one copy changes without the other, writers and readers work from
// different standards, and nothing else would notice. The copies may differ only
// in relative link paths, since they sit at different depths. (KIT.md is not a
// pair: the experiments copy carries the plan's status notes on purpose.)

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const pairs = [['kit/source/STANDARDS.md', 'experiments/STANDARDS.md']] as const;

/** Reads a repository file with its relative link prefixes (`../`) removed. */
function withoutRelativePrefixes(path: string): string {
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/\]\((?:\.\.\/)+/g, '](');
}

for (const [source, copy] of pairs) {
  test(`${copy} matches ${source} apart from relative link depth`, () => {
    assert.equal(withoutRelativePrefixes(copy), withoutRelativePrefixes(source));
  });
}
