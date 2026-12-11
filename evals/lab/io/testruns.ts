// The test runs that follow a session. Besides the hidden tests and the suite,
// an item with a reference solution has the workspace's final tests run
// against other versions of the product code: the code before the session, a
// correct solution, and each mutant of it. Only product files are swapped in;
// the tests stay as the session left them, and every swap is put back.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { isTestPath, parseDiff } from '../analysis/diff.ts';
import { parseTap } from '../analysis/tap.ts';
import type { Item, TestRun, TestRuns } from '../core/types.ts';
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
export function withFiles<T>(workspace: string, files: Record<string, string | null>, action: () => T): T {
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

export function collectTestRuns(input: {
  workspace: string;
  baseline: string;
  diff: string;
  storiesDir: string;
  item: Item;
}): TestRuns | null {
  const { workspace, baseline, diff, storiesDir, item } = input;
  if (!item.reference) return null;
  // The fixture's test folder, plus any test file the session added elsewhere.
  const targets = [
    'test/',
    ...parseDiff(diff)
      .filter((change) => change.status !== 'deleted' && isTestPath(change.path) && !change.path.startsWith('test/'))
      .map((change) => change.path),
  ];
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
