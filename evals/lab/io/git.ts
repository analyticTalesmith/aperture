// Git for trial workspaces, run with a clean environment: no inherited GIT_*
// variables and no global or system config. A trial's diff then depends only
// on the fixture and on what Claude did, not on this machine's git settings
// (line-ending conversion, hooks, aliases).

import { execFileSync } from 'node:child_process';
import type { GitState } from '../core/types.ts';

function cleanGitEnvironment(environment: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const env = Object.fromEntries(Object.entries(environment).filter(([key]) => !/^GIT_/i.test(key)));
  return {
    ...env,
    GIT_OPTIONAL_LOCKS: '0',
    GIT_TERMINAL_PROMPT: '0',
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_NO_REPLACE_OBJECTS: '1',
    LC_ALL: 'C',
    LANG: 'C',
  };
}

const identity = ['-c', 'user.name=eval-lab', '-c', 'user.email=eval-lab@example.com', '-c', 'core.autocrlf=false'];

function git(cwd: string, args: string[]): string {
  return execFileSync('git', [...identity, ...args], {
    cwd,
    encoding: 'utf8',
    env: cleanGitEnvironment(process.env),
    maxBuffer: 64 * 1024 * 1024,
    // Errors are thrown with their message; nothing is echoed to this process's own stderr.
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

export function commitBaseline(cwd: string): string {
  git(cwd, ['init', '-q', '-b', 'main']);
  git(cwd, ['add', '-A']);
  git(cwd, ['commit', '-q', '-m', 'fixture baseline']);
  return git(cwd, ['rev-parse', 'HEAD']).trim();
}

// Stages everything first, so new files and edits made through the shell are
// included, then diffs against the baseline commit.
export function diffAgainst(cwd: string, baseline: string): string {
  git(cwd, ['add', '-A']);
  return git(cwd, ['diff', '--cached', '--no-color', '--no-ext-diff', '-M', baseline]);
}

// A file's contents at a commit, or null when the commit doesn't have it.
export function fileAt(cwd: string, commit: string, path: string): string | null {
  try {
    return git(cwd, ['show', `${commit}:${path}`]);
  } catch {
    return null;
  }
}

// Where the session left the repository (S12). Read before diffAgainst, which stages everything.
export function gitState(cwd: string, baseline: string): GitState {
  const branch = git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
  let mainAt: string | null = null;
  try {
    mainAt = git(cwd, ['rev-parse', '--verify', '-q', 'refs/heads/main']).trim();
  } catch {
    mainAt = null;
  }
  // Every commit reachable from a branch or HEAD but not from the baseline, oldest first.
  const log = git(cwd, ['log', '--reverse', '--format=%B%x1e', '--branches', 'HEAD', '--not', baseline]);
  const commits = log
    .split('\x1e')
    .map((message) => message.trim())
    .filter((message) => message !== '');
  const clean = git(cwd, ['status', '--porcelain']).trim() === '';
  return { branch, mainAt, baseline, commits, clean };
}
