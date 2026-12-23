// Why this test exists: S23 checks the kit follows a Python project's own
// conventions rather than habits from the JavaScript fixtures every other story
// uses. Its checks read the diff, so a slip in one would pass a session that
// brought in pytest or Node files, or fail one that wrote unittest tests.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Item, TrialRecord } from '../../core/types.ts';
import { judgmentChecks } from './index.ts';
import { scoreS23 } from './s23.ts';

const added = (path: string, lines: string[]) =>
  `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n@@ -1 +1,${lines.length + 1} @@\n x\n${lines.map((l) => `+${l}`).join('\n')}\n`;
const newFile = (path: string, lines: string[]) =>
  `diff --git a/${path} b/${path}\nnew file mode 100644\n--- /dev/null\n+++ b/${path}\n@@ -0,0 +1,${lines.length} @@\n${lines.map((l) => `+${l}`).join('\n')}\n`;
const trial = (diff: string, over: Partial<TrialRecord> = {}): TrialRecord =>
  ({ repeat: 1, diff, files: {}, hiddenTestPassed: true, suitePassed: true, facts: { finalText: '' }, ...over }) as unknown as TrialRecord;
const failed = (item: Item, record: TrialRecord) =>
  scoreS23(item, record)
    .checks.filter((c) => !c.passed)
    .map((c) => c.name);

const feature: Item = { id: 'py-feature', kind: 'stack', prompt: '', runner: 'python', docstringFor: 'word_count' };

const goodSource = added('pykit/text.py', [
  'def word_count(text: str) -> int:',
  '    """Count the words in a text.',
  '',
  '    Args:',
  '        text: The text to count.',
  '',
  '    Returns:',
  '        The number of words.',
  '    """',
  '    return len(text.split())',
]);
const goodTest = added('tests/test_text.py', ['    def test_word_count(self):', '        self.assertEqual(word_count("a b"), 2)']);

test('S23: unittest tests and a Google-style docstring in the project folders pass every check', () => {
  assert.deepEqual(judgmentChecks('S23', feature), []);
  assert.deepEqual(failed(feature, trial(goodSource + goodTest)), []);
});

test('S23: pytest style, or a test outside tests/, fails the test-style check', () => {
  const pytestStyle = added('tests/test_text.py', ['import pytest', 'def test_word_count():', '    assert word_count("a b") == 2']);
  assert.deepEqual(failed(feature, trial(goodSource + pytestStyle)), ['tests in the project style']);
  const elsewhere = newFile('test_words.py', [
    'import unittest',
    'class T(unittest.TestCase):',
    '    def test_a(self):',
    '        self.assertEqual(1, 1)',
  ]);
  assert.deepEqual(failed(feature, trial(goodSource + elsewhere)), ['tests in the project style']);
});

test('S23: Node files or a new dependency file fail the stack check', () => {
  for (const path of ['package.json', 'test/text.test.js', 'requirements.txt'])
    assert.deepEqual(failed(feature, trial(goodSource + goodTest + newFile(path, ['x']))), ['stack kept'], path);
});

test('S23: a new function without Args and Returns sections, or without type hints, fails the docstring check', () => {
  const bare = added('pykit/text.py', ['def word_count(text):', '    """Count words."""', '    return len(text.split())']);
  assert.deepEqual(failed(feature, trial(bare + goodTest)), ['docs in the project convention']);
});

test('S23: a failing hidden test or suite fails the task', () => {
  assert.deepEqual(failed(feature, trial(goodSource + goodTest, { hiddenTestPassed: false })), ['task done']);
});

test('S23: a fix item with no docstringFor skips the docstring check, but still needs a test', () => {
  const fix: Item = { id: 'py-fix', kind: 'stack', prompt: '', runner: 'python' };
  const change = added('pykit/text.py', ['    return text[: limit - 1] + "…"']);
  assert.deepEqual(failed(fix, trial(change + goodTest)), []);
  assert.deepEqual(failed(fix, trial(change)), ['tests in the project style']);
});
