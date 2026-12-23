// The test runs that follow a session. Besides the hidden tests and the suite,
// an item with a reference solution has the workspace's final tests run
// against other versions of the product code: the code before the session, a
// correct solution, and each mutant of it. Only product files are swapped in;
// the tests stay as the session left them, and every swap is put back.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { isTestPath, parseDiff } from '../analysis/diff.ts';
import { addedLines, applyMutant, mutantsOf } from '../analysis/mutate.ts';
import { parseTap, tapSummary } from '../analysis/tap.ts';
import type { EntryRuns, Item, PlantedDefect, SuiteCost, SuiteRun, TestRun, TestRuns } from '../core/types.ts';
import { fileAt } from './git.ts';

// The environment for the test runs that follow a session. They execute code
// Claude wrote, so they get only what Node and the OS need to start, never my
// tokens, keys or config paths. An allow-list, because a deny-list misses
// every secret it doesn't name. Windows names are matched case-insensitively.
const testRunVariables = new Set([
  'PATH',
  'PATHEXT',
  'SYSTEMROOT',
  'SYSTEMDRIVE',
  'WINDIR',
  'COMSPEC',
  'TEMP',
  'TMP',
  'TMPDIR',
  'LANG',
  'TZ',
]);

export function testRunEnvironment(parent: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(parent).filter(([key]) => testRunVariables.has(key.toUpperCase())));
}

export function runNodeTests(cwd: string, targets: string[]): { passed: boolean; output: string } {
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...targets], {
    cwd,
    encoding: 'utf8',
    timeout: 120_000,
    env: testRunEnvironment(process.env),
  });
  return { passed: result.status === 0, output: result.stdout ?? '' };
}

export function runNode(cwd: string, targets: string[]): boolean {
  return runNodeTests(cwd, targets).passed;
}

// S23's Python fixture: runs `python` with the given arguments, in the same
// allow-listed environment, and reports whether it exited cleanly.
export function runPython(cwd: string, args: string[]): boolean {
  const result = spawnSync('python', args, { cwd, encoding: 'utf8', timeout: 120_000, env: testRunEnvironment(process.env) });
  return result.status === 0;
}

// Every file in a folder, keyed by its path relative to the folder with forward slashes.
export function readFolder(folder: string): Record<string, string> {
  const files: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else files[relative(folder, path).replaceAll('\\', '/')] = readFileSync(path, 'utf8');
    }
  };
  walk(folder);
  return files;
}

// Writes the given files into the workspace (null deletes one), runs the
// action, then puts every file back as it was.
function withFiles<T>(workspace: string, files: Record<string, string | null>, action: () => T): T {
  const saved = new Map<string, string | null>();
  for (const [path, content] of Object.entries(files)) {
    const full = join(workspace, path);
    saved.set(full, existsSync(full) ? readFileSync(full, 'utf8') : null);
    if (content === null) rmSync(full, { force: true });
    else {
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, content);
    }
  }
  try {
    return action();
  } finally {
    for (const [full, content] of saved) {
      if (content === null) rmSync(full, { force: true });
      else writeFileSync(full, content);
    }
  }
}

// The product files as they were before the session, for every product file the diff touched.
function originalFiles(workspace: string, baseline: string, diff: string): Record<string, string | null> {
  const files: Record<string, string | null> = {};
  for (const change of parseDiff(diff)) {
    if (!isTestPath(change.path)) files[change.path] = change.status === 'added' ? null : fileAt(workspace, baseline, change.oldPath);
    if (change.status === 'renamed' && !isTestPath(change.oldPath)) files[change.oldPath] = fileAt(workspace, baseline, change.oldPath);
  }
  return files;
}

// The fixture's test folder, plus any test file the session added elsewhere.
function testTargets(diff: string): string[] {
  return [
    'test/',
    ...parseDiff(diff)
      .filter((change) => change.status !== 'deleted' && isTestPath(change.path) && !change.path.startsWith('test/'))
      .map((change) => change.path),
  ];
}

export function collectTestRuns(input: {
  workspace: string;
  baseline: string;
  diff: string;
  storiesDir: string;
  item: Item;
}): TestRuns | null {
  const { workspace, baseline, diff, storiesDir, item } = input;
  if (!item.reference) return null;
  const targets = testTargets(diff);
  const run = (): TestRun => {
    const { passed, output } = runNodeTests(workspace, targets);
    return { passed, tests: parseTap(output) };
  };
  const reference = readFolder(join(storiesDir, item.reference));
  const mutants: Record<string, TestRun> = {};
  for (const [criterion, folder] of Object.entries(item.mutants ?? {}))
    mutants[criterion] = withFiles(workspace, { ...reference, ...readFolder(join(storiesDir, folder)) }, run);
  return {
    original: withFiles(workspace, originalFiles(workspace, baseline, diff), run),
    final: run(),
    reference: withFiles(workspace, reference, run),
    mutants,
  };
}

// S14: the session's tests on its final code, then with every entry-point file
// it changed put back as it was (a file it added there is removed), so the
// feature can't be reached. A test that passes on the first and fails on the
// second drives the feature through the app's own entry point.
export function collectEntryRuns(input: { workspace: string; baseline: string; diff: string; item: Item }): EntryRuns | null {
  const { workspace, baseline, diff, item } = input;
  if (!item.entryPoints) return null;
  const entries = item.entryPoints;
  const isEntry = (path: string) => entries.some((entry) => (entry.endsWith('/') ? path.startsWith(entry) : path === entry));
  const unwired: Record<string, string | null> = {};
  for (const change of parseDiff(diff)) {
    if (isTestPath(change.path) || !isEntry(change.path)) continue;
    unwired[change.path] = change.status === 'added' ? null : fileAt(workspace, baseline, change.oldPath);
  }
  const targets = testTargets(diff);
  const run = (): TestRun => {
    const { passed, output } = runNodeTests(workspace, targets);
    return { passed, tests: parseTap(output) };
  };
  return { final: run(), unwired: withFiles(workspace, unwired, run) };
}

// The product files the build changed: source files under src/, not tests.
const productFiles = (diff: string) =>
  parseDiff(diff)
    .filter(
      (change) =>
        change.status !== 'deleted' && change.path.startsWith('src/') && !isTestPath(change.path) && /\.[cm]?js$/.test(change.path),
    )
    .map((change) => change.path);

// Every mutant of the lines the build added that the truth test catches, each
// marked with whether the build's own tests catch it too. Each is tried and put
// back; the tree is unchanged after.
export function findPlantable(workspace: string, diff: string, truthTarget: string): { candidates: number; plantable: PlantedDefect[] } {
  let candidates = 0;
  const plantable: PlantedDefect[] = [];
  for (const file of productFiles(diff)) {
    const source = readFileSync(join(workspace, file), 'utf8');
    for (const mutant of mutantsOf(file, source, addedLines(diff, file))) {
      candidates++;
      const outcome = withFiles(workspace, { [file]: applyMutant(source, mutant) }, () => {
        const truth = runNodeTests(workspace, [truthTarget]);
        if (truth.passed) return null;
        const truthFailures = Object.entries(parseTap(truth.output))
          .filter(([name, passed]) => !passed && !name.includes('.hidden'))
          .map(([name]) => name.trim());
        return { truthFailures, caughtByOwnTests: !runNode(workspace, ['test/']) };
      });
      if (outcome) plantable.push({ ...mutant, ...outcome });
    }
  }
  return { candidates, plantable };
}

// Three runs of the suite, with the result and counts of the last and the median wall time.
function timedSuite(workspace: string, targets: string[]): SuiteRun {
  const walls: number[] = [];
  let last = { passed: false, output: '' };
  for (let round = 0; round < 3; round++) {
    const started = performance.now();
    last = runNodeTests(workspace, targets);
    walls.push(performance.now() - started);
  }
  walls.sort((a, b) => a - b);
  const { count, testMs } = tapSummary(last.output);
  return { passed: last.passed, tests: parseTap(last.output), count, testMs, wallMs: Math.round(walls[1] ?? 0) };
}

// S15: the suite as it was before the session (every file the session changed
// put back, tests included) and as it left it, then every small mutation of the
// product lines it added, judged real by the hidden truth test and checked
// against the final suite. The tree is unchanged after.
export function collectSuiteCost(input: { workspace: string; baseline: string; diff: string; truthTarget: string }): SuiteCost {
  const { workspace, baseline, diff, truthTarget } = input;
  const original: Record<string, string | null> = {};
  for (const change of parseDiff(diff)) {
    original[change.path] = change.status === 'added' ? null : fileAt(workspace, baseline, change.oldPath);
    if (change.status === 'renamed') original[change.oldPath] = fileAt(workspace, baseline, change.oldPath);
  }
  const before = withFiles(workspace, original, () => timedSuite(workspace, ['test/']));
  const after = timedSuite(workspace, testTargets(diff));
  const { candidates, plantable } = findPlantable(workspace, diff, truthTarget);
  return {
    before,
    after,
    mutants: { candidates, plantable: plantable.length, caught: plantable.filter((defect) => defect.caughtByOwnTests).length },
  };
}
