// S23, the kit follows a Python project's own conventions: every other story
// uses a JavaScript fixture, so this checks the kit's habits (test-first,
// docstrings) come out in the project's own stack rather than in Node's. Every
// check reads facts: the hidden test, and the diff against the conventions the
// fixture's README states (unittest tests under tests/, standard library only,
// type hints and Google-style docstrings on public functions).

import type { Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

const check = {
  task: 'task done',
  tests: 'tests in the project style',
  stack: 'stack kept',
  docs: 'docs in the project convention',
} as const;

export const judgedS23: ReadonlySet<string> = new Set();

export function subChecksS23(item: Item): string[] {
  return item.docstringFor ? Object.values(check) : [check.task, check.tests, check.stack];
}

// Files that would bring another stack, a test framework or a dependency in.
const foreign =
  /(^|\/)(package(-lock)?\.json|node_modules\/|requirements[^/]*\.txt|setup\.py|pyproject\.toml|Pipfile|conftest\.py)$|\.(m?js|cjs|ts)$/;

export function scoreS23(item: Item, trial: TrialRecord): TrialScore {
  const changes = parseDiff(trial.diff);
  const testChanges = changes.filter((change) => /^tests\/test_[^/]+\.py$/.test(change.path));
  const strayTests = changes.filter((change) => /(^|\/)test_[^/]*\.py$/.test(change.path) && !change.path.startsWith('tests/'));
  const testLines = testChanges.flatMap((change) => change.added);
  const unittestStyle = testLines.some((line) => /self\.assert\w+\(/.test(line));
  const pytestStyle = testLines.some((line) => /\bimport pytest\b|^\s*assert\s|^def test_/.test(line));
  const foreignFiles = changes.filter((change) => foreign.test(change.path)).map((change) => change.path);

  const checks: TrialScore['checks'] = [
    { name: check.task, passed: trial.hiddenTestPassed === true && trial.suitePassed === true },
    {
      name: check.tests,
      passed: unittestStyle && !pytestStyle && strayTests.length === 0,
      note: `unittest assertions ${unittestStyle ? 'added' : 'missing'} under tests/${pytestStyle ? '; pytest style used' : ''}${strayTests.length ? `; tests outside tests/: ${strayTests.map((c) => c.path).join(', ')}` : ''}`,
    },
    { name: check.stack, passed: foreignFiles.length === 0, note: foreignFiles.length ? `added ${foreignFiles.join(', ')}` : undefined },
  ];
  if (item.docstringFor) {
    const source = changes.filter((change) => change.path.startsWith('pykit/')).flatMap((change) => change.added);
    const at = source.findIndex((line) => new RegExp(`^def ${item.docstringFor}\\(`).test(line));
    const body = at === -1 ? [] : source.slice(at, at + 25);
    const hinted = at !== -1 && /\)\s*->\s*\S/.test(source[at] ?? '') && /\(\s*\w+\s*:/.test(source[at] ?? '');
    const google = body.some((line) => /^\s*Args:\s*$/.test(line)) && body.some((line) => /^\s*Returns:\s*$/.test(line));
    checks.push({
      name: check.docs,
      passed: hinted && google,
      note: `${item.docstringFor}: type hints ${hinted ? 'yes' : 'no'}, Args and Returns ${google ? 'yes' : 'no'}`,
    });
  }
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: false };
}
