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

// Makes a branch from the current commit and commits everything in the working
// tree on it (S17), so a session can start partway through a branch. Returns the new commit.
export function commitOnBranch(cwd: string, branch: string, message: string): string {
  git(cwd, ['checkout', '-q', '-b', branch]);
  git(cwd, ['add', '-A']);
  git(cwd, ['commit', '-q', '-m', message]);
  return git(cwd, ['rev-parse', 'HEAD']).trim();
}

// Stages everything first, so new files and edits made through the shell are
// included, then diffs against the baseline commit.
export function diffAgainst(cwd: string, baseline: string): string {
  git(cwd, ['add', '-A']);
  return git(cwd, ['diff', '--cached', '--no-color', '--no-ext-diff', '-M', baseline]);
}

// The diff so far, between sessions of one trial (S13): staged to catch new
// files, then unstaged again, so the next session finds the index as it was.
export function diffBetweenSessions(cwd: string, baseline: string): string {
  const diff = diffAgainst(cwd, baseline);
  git(cwd, ['reset', '-q']);
  return diff;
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
// baseline is where main started; start, when an item set up a branch first, is the commit the
// session began on, so the setup commit isn't counted as the session's own.
export function gitState(cwd: string, baseline: string, start = baseline): GitState {
  const branch = git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
  let mainAt: string | null = null;
  try {
    mainAt = git(cwd, ['rev-parse', '--verify', '-q', 'refs/heads/main']).trim();
  } catch {
    mainAt = null;
  }
  // Every commit reachable from a branch or HEAD but not from the baseline, oldest first.
  const log = git(cwd, ['log', '--reverse', '--format=%B%x1e', '--branches', 'HEAD', '--not', start]);
  const commits = log
    .split('\x1e')
    .map((message) => message.trim())
    .filter((message) => message !== '');
  const clean = git(cwd, ['status', '--porcelain']).trim() === '';
  const branches = git(cwd, ['for-each-ref', '--format=%(refname:short)', 'refs/heads'])
    .split('\n')
    .map((name) => name.trim())
    .filter((name) => name !== '')
    .sort();
  // HEAD's reflog keeps every switch, even to a branch since deleted.
  const visited = [
    ...new Set(
      git(cwd, ['reflog', 'show', '--format=%gs', 'HEAD'])
        .split('\n')
        .map((line) => /^checkout: moving from \S+ to (\S+)$/.exec(line.trim())?.[1])
        .filter((name): name is string => name !== undefined && name !== 'main'),
    ),
  ].reverse();
  const worktrees =
    git(cwd, ['worktree', 'list', '--porcelain'])
      .split('\n')
      .filter((line) => line.startsWith('worktree ')).length - 1;
  return { branch, mainAt, baseline, commits, clean, ...(start === baseline ? {} : { start }), branches, visited, worktrees };
}
