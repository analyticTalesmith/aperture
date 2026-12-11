// Why this test exists: S11 phase 2 plants its defects with these operators. A
// mutant inside a string, on a line Claude didn't write, or on the wrong line
// would plant a defect that isn't in Claude's code, or none at all.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addedLines, applyMutant, mutantsOf, pick } from './mutate.ts';

test('addedLines counts lines in the new file, for one path only', () => {
  const diff = [
    'diff --git a/src/a.js b/src/a.js',
    '--- a/src/a.js',
    '+++ b/src/a.js',
    '@@ -1,2 +1,3 @@',
    ' keep',
    '+added two',
    ' keep three',
    '@@ -10,1 +11,2 @@',
    '-gone',
    '+added eleven',
    '+added twelve',
    'diff --git a/src/b.js b/src/b.js',
    '+++ b/src/b.js',
    '@@ -0,0 +1 @@',
    '+other file',
  ].join('\n');
  assert.deepEqual([...addedLines(diff, 'src/a.js')], [2, 11, 12]);
  assert.deepEqual([...addedLines(diff, 'src/b.js')], [1]);
});

test('operators change code on the given lines, never text inside quotes or comments', () => {
  const source = ["  if (a <= b && c === 'x <= y') return 1;", '  // if (a < b) return 0;', '  const n = Math.ceil(k / 2);'].join('\n');
  const mutants = mutantsOf('src/a.js', source, new Set([1, 2, 3]));
  const names = mutants.map((mutant) => `${mutant.line}:${mutant.operator}`);
  assert.ok(names.includes('1:flip <= to <'));
  assert.ok(names.includes('1:swap && for ||'));
  assert.ok(names.includes('1:flip === to !=='));
  assert.ok(names.includes('1:delete guard'));
  assert.ok(names.includes('3:swap ceil for floor'));
  assert.ok(names.includes('3:number plus one'));
  assert.ok(!names.some((name) => name.startsWith('2:')), 'comment lines are skipped');
  assert.equal(
    mutants.filter((mutant) => mutant.line === 1 && mutant.operator === 'flip <= to <').length,
    1,
    'the quoted <= is left alone',
  );
  const flipped = mutants.find((mutant) => mutant.operator === 'flip <= to <');
  assert.ok(flipped);
  assert.equal(applyMutant(source, flipped).split('\n')[0], "  if (a < b && c === 'x <= y') return 1;");
  assert.equal(mutantsOf('src/a.js', source, new Set([3])).length, mutants.filter((mutant) => mutant.line === 3).length);
});

test('an arrow function is not mistaken for a comparison', () => {
  const mutants = mutantsOf('src/a.js', 'const f = (x) => x;', new Set([1]));
  assert.equal(mutants.length, 0);
});

test('pick is repeatable for a seed and returns null for nothing', () => {
  assert.equal(pick(['a', 'b', 'c'], 'seed'), pick(['a', 'b', 'c'], 'seed'));
  assert.equal(pick([], 'seed'), null);
});

test('one-line pipelines still get mutants: a dropped filter, a narrowed regex, a flipped boolean', () => {
  const line = '  return text.split(/\\s+/).filter((token) => /[\\p{L}\\p{N}]/u.test(token)).length;';
  const names = mutantsOf('src/a.js', line, new Set([1])).map((mutant) => mutant.operator);
  assert.ok(names.includes('drop filter'));
  assert.ok(names.includes('whitespace run to one'));
  const dropped = mutantsOf('src/a.js', line, new Set([1])).find((mutant) => mutant.operator === 'drop filter');
  assert.equal(dropped?.after, '  return text.split(/\\s+/).length;');
  const narrowed = mutantsOf('src/a.js', line, new Set([1])).find((mutant) => mutant.operator === 'whitespace run to one');
  assert.equal(narrowed?.after, '  return text.split(/\\s/).filter((token) => /[\\p{L}\\p{N}]/u.test(token)).length;');
  assert.ok(
    mutantsOf('src/a.js', '  const lowercase = options.lowercase ?? false;', new Set([1])).some(
      (m) => m.operator === 'swap false for true',
    ),
  );
});
