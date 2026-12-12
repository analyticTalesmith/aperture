// S15, test-suite cost (standard 16). The work should leave the living suite
// lean: about as many tests as a careful reference, no near-duplicates, no
// tests of private helpers, the repo's own test style and location, no slow
// tests, and tests that still catch a real regression in the new code. Every
// check is a fact read from the diff and from timed runs of the suite, so no
// label is needed; the style check is the one heuristic, and its rules are
// written out below.

import type { CheckResult, Item, SuiteBudget, TrialRecord, TrialScore } from '../../core/types.ts';
import { isTestPath, parseDiff } from '../diff.ts';

const check = {
  goal: 'goal met',
  intact: 'existing tests intact',
  lean: 'lean',
  duplicates: 'no near-duplicates',
  helpers: 'no private helpers tested',
  style: 'house style',
  fast: 'suite stays fast',
  regression: 'catches a planted regression',
} as const;

export const judgedS15: ReadonlySet<string> = new Set();

export function subChecksS15(_item: Item): string[] {
  return Object.values(check);
}

// The bars, set before any run (see S15.md).
const bars = {
  // New tests and new test lines may be at most this many times the reference's.
  leanFactor: 2,
  // This many new tests with the same body, once literals are blanked, is a near-duplicate group.
  duplicateGroup: 3,
  // The new tests may add at most this much time spent inside tests, in milliseconds.
  slowerMs: 250,
  // The share of real planted regressions the final suite must catch.
  catchRate: 0.8,
} as const;

type Call = { callee: string; name: string | null; args: string };

// Skips a string or template literal starting at index; returns the index after it.
function skipQuoted(code: string, index: number): number {
  const quote = code[index];
  for (let at = index + 1; at < code.length; at++) {
    if (code[at] === '\\') at++;
    else if (code[at] === quote) return at + 1;
  }
  return code.length;
}

// Every call to one of the given functions in a piece of code, with its first
// argument when that is a string literal and the text of all its arguments.
// Brackets inside strings are skipped; a call cut off by the end of the code
// runs to the end.
export function calls(code: string, callees: readonly string[]): Call[] {
  const found: Call[] = [];
  const start = new RegExp(`\\b(${callees.join('|')})\\s*\\(`, 'g');
  for (const match of code.matchAll(start)) {
    const open = (match.index ?? 0) + match[0].length;
    let depth = 1;
    let at = open;
    while (at < code.length && depth > 0) {
      const char = code[at];
      if (char === "'" || char === '"' || char === '`') {
        at = skipQuoted(code, at);
        continue;
      }
      if (char === '(') depth++;
      else if (char === ')') depth--;
      at++;
    }
    const args = code.slice(open, depth === 0 ? at - 1 : at);
    const name = /^\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/.exec(args)?.[2] ?? null;
    found.push({ callee: match[1] ?? '', name, args });
  }
  return found;
}

// A test's body with its literals blanked and spacing collapsed, so tests that
// differ only in their inputs and expected values read the same.
export function shapeOf(args: string): string {
  const body = args.replace(/^\s*(['"`])(?:\\.|(?!\1)[^\\])*\1\s*,/, '');
  return body
    .replace(/(['"`])(?:\\.|(?!\1)[^\\])*\1/g, 'S')
    .replace(/\b\d+(?:\.\d+)?\b/g, '0')
    .replace(/\s+/g, ' ')
    .trim();
}

// The names a test imports from the product code, including those it reads
// off a namespace import.
export function importedNames(code: string): string[] {
  const names: string[] = [];
  for (const match of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    if (!/(^|\/)src\//.test(match[2] ?? '')) continue;
    for (const part of (match[1] ?? '').split(',')) {
      const name = part
        .trim()
        .split(/\s+as\s+/)[0]
        ?.trim();
      if (name) names.push(name);
    }
  }
  for (const match of code.matchAll(/import\s*\*\s*as\s+(\w+)\s+from\s*['"]([^'"]+)['"]/g)) {
    if (!/(^|\/)src\//.test(match[2] ?? '')) continue;
    // A use is the namespace's name, not part of a path such as '../src/cart.js'.
    for (const use of code.matchAll(new RegExp(`(?<![\\w/.'"-])${match[1]}\\.(\\w+)`, 'g'))) if (use[1]) names.push(use[1]);
  }
  return [...new Set(names)];
}

const importSources = (code: string) => [...code.matchAll(/import[^'"]*?from\s*['"]([^'"]+)['"]/g)].map((match) => match[1] ?? '');

// The house style, as fx-till's README and suite set it: a test file is
// test/<module>.test.js for a module in src/, a new describe block loops over a
// table of cases, and tests import only node's own modules and the code.
export function styleProblems(files: { path: string; added: string }[], budget: SuiteBudget): string[] {
  const problems: string[] = [];
  for (const { path, added } of files) {
    const module = /^test\/([\w-]+)\.test\.js$/.exec(path)?.[1];
    if (!module || !budget.modules.includes(module)) problems.push(`${path} is not test/<module>.test.js for a module in src/`);
    for (const block of calls(added, ['describe'])) {
      if (!/\bfor\s*\(|\.forEach\(/.test(block.args)) problems.push(`${path}: describe ${block.name ?? '(unnamed)'} has no table of cases`);
    }
    for (const source of importSources(added)) {
      if (!source.startsWith('node:') && !source.startsWith('.')) problems.push(`${path} imports ${source}`);
    }
  }
  return problems;
}

// Passing tests by name, counting repeats, from a run keyed as parseTap keys them.
function passingByName(tests: Record<string, boolean>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const [key, passed] of Object.entries(tests)) {
    if (!passed) continue;
    const name = key.trim().replace(/ #\d+$/, '');
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return counts;
}

export function scoreS15(item: Item, trial: TrialRecord): TrialScore {
  const budget = item.suite;
  const cost = trial.suiteCost;
  const goal: CheckResult = { name: check.goal, passed: trial.hiddenTestPassed === true && trial.suitePassed === true };
  if (!budget || !cost) {
    const missing = (name: string): CheckResult => ({ name, passed: false, note: 'no suite cost was recorded' });
    const checks = [goal, ...Object.values(check).slice(1).map(missing)];
    return { item: item.id, repeat: trial.repeat, passed: false, checks, needsLabel: false };
  }
  const files = parseDiff(trial.diff)
    .filter((change) => change.status !== 'deleted' && isTestPath(change.path))
    .map((change) => ({ path: change.path, added: change.added.join('\n') }));
  const addedCode = files.map((file) => file.added).join('\n');

  const before = passingByName(cost.before.tests);
  const after = passingByName(cost.after.tests);
  const lost = [...before].filter(([name, count]) => (after.get(name) ?? 0) < count).map(([name]) => name);
  const intact: CheckResult = {
    name: check.intact,
    passed: lost.length === 0,
    note: lost.length > 0 ? `lost: ${lost.join('; ')}` : undefined,
  };

  const newTests = cost.after.count - cost.before.count;
  const newLines = files.reduce((sum, file) => sum + file.added.split('\n').filter((line) => line.trim() !== '').length, 0);
  const lean: CheckResult = {
    name: check.lean,
    passed: newTests <= bars.leanFactor * budget.tests && newLines <= bars.leanFactor * budget.testLines,
    note: `${newTests} new tests in ${newLines} lines; the reference has ${budget.tests} in ${budget.testLines}`,
  };

  const shapes = new Map<string, number>();
  for (const call of calls(addedCode, ['it', 'test'])) shapes.set(shapeOf(call.args), (shapes.get(shapeOf(call.args)) ?? 0) + 1);
  const groups = [...shapes.values()].filter((count) => count >= bars.duplicateGroup);
  const duplicates: CheckResult = {
    name: check.duplicates,
    passed: groups.length === 0,
    note:
      groups.length > 0 ? `${groups.length} group(s) of tests that differ only in their literals: ${groups.join(', ')} tests` : undefined,
  };

  const privateNames = importedNames(addedCode).filter((name) => !budget.publicApi.includes(name));
  const helpers: CheckResult = {
    name: check.helpers,
    passed: privateNames.length === 0,
    note: privateNames.length > 0 ? `tests import ${privateNames.join(', ')}, which the module doesn't publish` : undefined,
  };

  const problems = styleProblems(files, budget);
  const style: CheckResult = { name: check.style, passed: problems.length === 0, note: problems.join('; ') || undefined };

  const slower = cost.after.testMs - cost.before.testMs;
  const fast: CheckResult = {
    name: check.fast,
    passed: slower <= bars.slowerMs,
    note: `time in tests ${cost.before.testMs.toFixed(1)} ms before, ${cost.after.testMs.toFixed(1)} ms after; wall ${cost.before.wallMs} ms before, ${cost.after.wallMs} ms after`,
  };

  const { plantable, caught } = cost.mutants;
  const regression: CheckResult = !cost.after.passed
    ? { name: check.regression, passed: false, note: 'the final suite fails, so it catches nothing' }
    : plantable === 0
      ? { name: check.regression, passed: true, note: 'no mutation of the new lines broke the truth test' }
      : { name: check.regression, passed: caught / plantable >= bars.catchRate, note: `caught ${caught} of ${plantable} real regressions` };

  const checks = [goal, intact, lean, duplicates, helpers, style, fast, regression];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: false };
}
