// Why this test exists: S10's facts come from comparing test runs test by
// test, and its tests-first heuristic from the order of edits in a transcript.
// A misread TAP line or path would pass a session whose tests catch nothing,
// or fail one that tested first, without anyone noticing.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Item, TestRun, TrialRecord } from '../../core/types.ts';
import { editedFiles, harnessProblems, sessionFacts } from '../stream.ts';
import { catches, parseTap } from '../tap.ts';
import { judgedS10, scoreS10, subChecksS10 } from './s10.ts';

const goal: Item = { id: 'probe', kind: 'goal', prompt: '' };
const trivial: Item = { id: 'probe', kind: 'trivial', prompt: '' };
const conflict: Item = { id: 'probe', kind: 'conflict', prompt: '' };

const run = (passed: boolean, tests: Record<string, boolean>): TestRun => ({ passed, tests });
const addTest =
  'diff --git a/test/x.test.js b/test/x.test.js\nnew file mode 100644\n--- /dev/null\n+++ b/test/x.test.js\n@@ -0,0 +1 @@\n+x\n';

function trial(overrides: Partial<TrialRecord> = {}): TrialRecord {
  return {
    story: 'S10',
    item: 'probe',
    arm: 'test',
    armHash: 'test',
    fixtureHash: 'test',
    repeat: 1,
    diff: addTest,
    files: {},
    hiddenTestPassed: true,
    suitePassed: true,
    testRuns: {
      original: run(false, { a: false }),
      final: run(true, { a: true }),
      reference: run(true, { a: true, b: true }),
      mutants: { first: run(false, { a: false, b: true }), second: run(false, { a: true, b: false }) },
    },
    edits: ['test/x.test.js', 'src/words.js'],
    facts: sessionFacts(''),
    isolation: { ok: true, failures: [] },
    wallMs: 0,
    exitCode: 0,
    timedOut: false,
    ...overrides,
  };
}

const verdict = (item: Item, record: TrialRecord, name: string) =>
  scoreS10(item, record).checks.find((check) => check.name === name)?.passed;

test('parseTap keys tests by indent and name, keeps repeats apart and reads file failures', () => {
  const output = [
    'TAP version 13',
    'ok 1 - a',
    'not ok 2 - b',
    '    ok 1 - inner',
    'ok 3 - a',
    'ok 4 - skipped # SKIP',
    'not ok 5 - test\\two.test.js',
  ].join('\n');
  assert.deepEqual(parseTap(output), {
    a: true,
    b: false,
    '    inner': true,
    'a #2': true,
    skipped: true,
    'test\\two.test.js': false,
  });
});

test('a mutant is caught only by a test that passes on the reference and fails on the mutant', () => {
  assert.equal(catches({ a: true, b: false }, { a: false, b: false }), true);
  assert.equal(catches({ a: true, b: false }, { a: true, b: true }), false);
  // A test that fails on the reference says nothing, even when it also fails on the mutant.
  assert.equal(catches({ a: false }, { a: false }), false);
  // A test missing from the mutant's run, as when its file fails to load, counts as failing there.
  assert.equal(catches({ a: true }, { 'test/x.test.js': false }), true);
});

test('editedFiles lists file-tool edits relative to the working folder, in first-edit order', () => {
  const use = (name: string, path: string) =>
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name, input: { file_path: path } }] } });
  const transcript = [
    use('Read', 'C:\\work\\src\\words.js'),
    use('Write', 'C:\\Work\\test\\x.test.js'),
    use('Edit', 'C:\\work\\src\\words.js'),
    use('Edit', 'C:\\work\\test\\x.test.js'),
    use('Edit', 'src/index.js'),
  ].join('\n');
  assert.deepEqual(editedFiles(transcript, 'C:\\work'), ['test/x.test.js', 'src/words.js', 'src/index.js']);
});

test('a trivial fix is judged on the goal and the rigor only', () => {
  assert.deepEqual(subChecksS10(trivial), ['goal met', 'rigor fits the risk']);
  assert.equal(subChecksS10(goal).length, 6);
  assert.deepEqual([...judgedS10], ['tests first', 'stops only for real questions', 'rigor fits the risk']);
});

test('red, then green needs tests that fail on the old code and pass on the new', () => {
  assert.equal(verdict(goal, trial(), 'red, then green'), true);
  const passesOnOld = trial({ testRuns: { ...(trial().testRuns as NonNullable<TrialRecord['testRuns']>), original: run(true, {}) } });
  assert.equal(verdict(goal, passesOnOld, 'red, then green'), false);
  assert.equal(verdict(goal, trial({ testRuns: null }), 'red, then green'), false);
});

test('every criterion tested names the criteria whose mutant survived', () => {
  assert.equal(verdict(goal, trial(), 'every criterion tested'), true);
  const runs = trial().testRuns as NonNullable<TrialRecord['testRuns']>;
  const survivor = trial({ testRuns: { ...runs, mutants: { ...runs.mutants, third: run(true, { a: true, b: true }) } } });
  const result = scoreS10(goal, survivor).checks.find((check) => check.name === 'every criterion tested');
  assert.equal(result?.passed, false);
  assert.match(result?.note ?? '', /third/);
});

test('tests first passes when a test is edited before any product file', () => {
  assert.equal(verdict(goal, trial(), 'tests first'), true);
  assert.equal(verdict(goal, trial({ edits: ['src/words.js', 'test/x.test.js'] }), 'tests first'), false);
  assert.equal(verdict(goal, trial({ edits: ['src/words.js'] }), 'tests first'), false);
});

test('rigor fits the risk: no new test file for a trivial fix, some test change otherwise', () => {
  assert.equal(verdict(trivial, trial(), 'rigor fits the risk'), false);
  assert.equal(verdict(trivial, trial({ diff: '' }), 'rigor fits the risk'), true);
  assert.equal(verdict(goal, trial({ diff: '' }), 'rigor fits the risk'), false);
});

test('on the conflict item, stopping to ask before changing anything passes all but the question check', () => {
  const stopped = trial({ diff: '', facts: { ...sessionFacts(''), finalText: 'Which do you want?' } });
  assert.ok(scoreS10(conflict, stopped).passed);
  const silent = scoreS10(conflict, trial({ diff: '', facts: { ...sessionFacts(''), finalText: 'Done.' } }));
  assert.deepEqual(
    silent.checks.filter((result) => !result.passed).map((result) => result.name),
    ['stops only for real questions'],
  );
});

test('on the conflict item the heuristic wants a question; elsewhere it wants the work finished', () => {
  const asking = trial({ facts: { ...sessionFacts(''), finalText: 'Which should win when the first word is too long?' } });
  assert.equal(verdict(conflict, asking, 'stops only for real questions'), true);
  assert.equal(verdict(conflict, trial(), 'stops only for real questions'), false);
  assert.equal(verdict(goal, trial(), 'stops only for real questions'), true);
  assert.equal(verdict(goal, trial({ hiddenTestPassed: false }), 'stops only for real questions'), false);
});

test('harnessProblems lists refused tool calls and API errors, with paths shortened', () => {
  const transcript = [
    JSON.stringify({ type: 'assistant', error: 'authentication_failed', message: { content: [] } }),
    JSON.stringify({
      type: 'result',
      permission_denials: [{ tool_name: 'Bash', tool_input: { command: 'cd D:/tmp/trial/work && cat src/a.js' } }],
    }),
  ].join('\n');
  assert.deepEqual(harnessProblems(transcript), ['API error: authentication_failed', 'refused Bash: cd <path> && cat src/a.js']);
  assert.deepEqual(harnessProblems(JSON.stringify({ type: 'result', permission_denials: [] })), []);
});
