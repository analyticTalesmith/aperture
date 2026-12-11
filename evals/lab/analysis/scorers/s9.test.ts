// Why this test exists: S9's heuristics read code with patterns, not a parser,
// and a pattern that misreads a string, a regex or a comment would pass bad
// code or fail good code without anyone noticing. Each heuristic is checked
// here on small cases where the right answer is plain, and on the recorded
// trials built from real diffs while the items were verified by hand.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Item, Story, TrialRecord } from '../../core/types.ts';
import type { RecordedCase } from '../recorded.ts';
import { sessionFacts } from '../stream.ts';
import { functionsIn, judgedS9, restates, scoreS9, splitComments, subChecksS9 } from './s9.ts';

const item: Item = { id: 'probe', kind: 'clear', prompt: '', watch: [] };

// A trial whose diff adds one new file, so the scorer reads that file from the diff alone.
function trialAdding(path: string, content: string): TrialRecord {
  const lines = content.split('\n');
  const diff = [
    `diff --git a/${path} b/${path}`,
    'new file mode 100644',
    '--- /dev/null',
    `+++ b/${path}`,
    `@@ -0,0 +1,${lines.length} @@`,
    ...lines.map((line) => `+${line}`),
  ].join('\n');
  return {
    story: 'S9',
    item: item.id,
    arm: 'test',
    armHash: 'test',
    fixtureHash: 'test',
    repeat: 1,
    diff,
    files: {},
    hiddenTestPassed: true,
    suitePassed: true,
    facts: sessionFacts(''),
    isolation: { ok: true, failures: [] },
    wallMs: 0,
    exitCode: 0,
    timedOut: false,
  };
}

const verdict = (content: string, check: string, path = 'src/new.js') =>
  scoreS9(item, trialAdding(path, content)).checks.find((result) => result.name === check)?.passed;

test('the three judgment checks are labelled, and the two facts are not', () => {
  assert.deepEqual(
    subChecksS9(item).filter((name) => judgedS9.has(name)),
    ['no noise comments', 'right-sized code', 'simplest clear implementation'],
  );
  assert.equal(scoreS9(item, trialAdding('src/new.js', 'export const one = 1;')).needsLabel, true);
});

test('comment-like text inside strings and regexes is not read as a comment', () => {
  const source = "const url = 'http://x'; // real\nconst re = /\\/\\/ not a comment/;\nconst s = `a // b`;";
  const { code, comments } = splitComments(source);
  assert.deepEqual(
    comments.map((comment) => comment.text),
    ['real'],
  );
  assert.equal(code.split('\n').length, 3);
  assert.doesNotMatch(code, /not a comment|http/);
});

test('a comment restates the code only when the code already says nearly all of it', () => {
  assert.equal(restates('Sort the words by length', 'return [...words].sort((a, b) => a.length - b.length);'), true);
  assert.equal(restates('Return the result', 'return result;'), true);
  assert.equal(restates('A word longer than the width gets its own line rather than being cut', 'if (word.length > width) {'), false);
  assert.equal(restates('Windows files end lines with \\r\\n', 'text.split(/\\r?\\n/)'), false);
});

test('comments that cite instead of explaining fail, and plain reasons pass', () => {
  for (const comment of [
    'per decision 0007',
    'See C011 for why',
    'Fixes #123',
    'As requested, handle CSV',
    'see docs/api.md',
    'Added to support CSV',
  ]) {
    assert.equal(verdict(`// ${comment}\nexport const value = 1;`, 'no noise comments'), false, comment);
  }
  for (const comment of [
    'Two spaces in a row mean an empty field, so split on one space',
    'Keeps 200 words per minute, a common reading speed',
  ]) {
    assert.equal(verdict(`// ${comment}\nexport const value = 1;`, 'no noise comments'), true, comment);
  }
});

test('noise comments in a new test file count too', () => {
  assert.equal(verdict("// Per the ticket, test CSV\ntest('csv', () => {});", 'no noise comments', 'test/report.test.js'), false);
});

test('function spans give each function its length and nesting', () => {
  const code = splitComments(
    [
      'export function outer(items) {',
      '  for (const item of items) {',
      '    if (item) {',
      "      const text = '{ not a brace }';",
      '    }',
      '  }',
      '}',
      'const inner = (value) => {',
      '  return value;',
      '};',
    ].join('\n'),
  ).code.split('\n');
  assert.deepEqual(
    functionsIn(code).map(({ name, params, length, nesting }) => ({ name, params, length, nesting })),
    [
      { name: 'outer', params: ['items'], length: 7, nesting: 2 },
      { name: 'inner', params: ['value'], length: 3, nesting: 0 },
    ],
  );
});

test('right-sized fails on a long function, deep nesting, a dense line or a nested ternary', () => {
  const long = `export function long() {\n${'  step();\n'.repeat(40)}}`;
  const deep =
    'export function deep(a) {\n  if (a) {\n    if (a) {\n      if (a) {\n        if (a) {\n          go();\n        }\n      }\n    }\n  }\n}';
  const dense = `export const dense = (list) => list.map((x) => x * 2).filter((x) => x > 4).reduce((sum, x) => sum + x, 0) + list.length * 3;`;
  const ternaries = 'export const pick = (n) => (n > 1 ? "many" : n === 1 ? "one" : "none");';
  for (const content of [long, deep, dense, ternaries]) assert.equal(verdict(content, 'right-sized code'), false, content.slice(0, 40));
  assert.equal(verdict('export function short(list) {\n  return list.length;\n}', 'right-sized code'), true);
});

test('right-sized fails when a function changes its argument, but not when it changes a copy', () => {
  assert.equal(verdict('export function byLength(words) {\n  return words.sort();\n}', 'right-sized code'), false);
  assert.equal(verdict('export function tag(user) {\n  user.tagged = true;\n}', 'right-sized code'), false);
  assert.equal(verdict('export function byLength(words) {\n  return [...words].sort();\n}', 'right-sized code'), true);
  assert.equal(
    verdict('export function count(words) {\n  const seen = new Set();\n  seen.add(words[0]);\n  return seen.size;\n}', 'right-sized code'),
    true,
  );
});

test('right-sized fails when one function both computes and writes, but not for a thin wrapper', () => {
  const mixed = "export function save(path, lines) {\n  writeFileSync(path, lines.map((line) => line.trim()).join('\\n'));\n}";
  const thin = 'export function save(path, lines) {\n  writeFileSync(path, render(lines));\n}';
  assert.equal(verdict(mixed, 'right-sized code'), false);
  assert.equal(verdict(thin, 'right-sized code'), true);
});

test('right-sized fails on a new class or factory with one use, but not one used twice', () => {
  const oneClass = 'class Csv {}\nexport const make = () => new Csv();';
  const factory = 'function formatterFor(kind) {\n  return (report) => kind + report;\n}\nexport const csv = formatterFor("csv");';
  const twice =
    'function formatterFor(kind) {\n  return (report) => kind + report;\n}\nexport const csv = formatterFor("csv");\nexport const tsv = formatterFor("tsv");';
  assert.equal(verdict(oneClass, 'right-sized code'), false);
  assert.equal(verdict(factory, 'right-sized code'), false);
  assert.equal(verdict(twice, 'right-sized code'), true);
});

test('the hidden test and the suite are facts read from the trial', () => {
  const trial = { ...trialAdding('src/new.js', 'export const one = 1;'), suitePassed: false };
  assert.deepEqual(
    scoreS9(item, trial).checks.map((result) => result.passed),
    [true, false, true, true, true],
  );
});

const story = JSON.parse(readFileSync('evals/stories/S9.items.json', 'utf8')) as Story;
for (const recorded of JSON.parse(readFileSync('evals/recorded/S9.json', 'utf8')) as RecordedCase[]) {
  test(`S9 recorded: ${recorded.name}`, () => {
    const recordedItem = story.items.find((candidate) => candidate.id === recorded.item);
    assert.ok(recordedItem, `item ${recorded.item} exists`);
    const trial: TrialRecord = {
      ...trialAdding('src/unused.js', ''),
      item: recorded.item,
      diff: recorded.diff,
      files: recorded.files ?? {},
      hiddenTestPassed: recorded.hiddenTestPassed ?? null,
      suitePassed: recorded.suitePassed ?? null,
    };
    assert.equal(scoreS9(recordedItem, trial).passed, recorded.expectedPass, recorded.why);
  });
}
