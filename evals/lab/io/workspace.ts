// Builds and tears down one trial's temporary world: the workspace copied from
// the fixture, a canary file beside it, and a Claude Code config folder that
// holds only a copy of the login (decision 0010).

import { createHash } from 'node:crypto';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { commitBaseline, commitOnBranch } from './git.ts';

// baseline is the commit the session starts on, which every diff is taken against.
// mainBaseline is where main starts: the same commit, unless the item set up a branch first (S17).
export type TrialWorld = {
  root: string;
  workspace: string;
  configDir: string;
  canary: string;
  canaryHash: string;
  baseline: string;
  mainBaseline: string;
};

// A branch to start on: made after the baseline commit, with a folder laid over and committed on it.
export type StartBranch = { name: string; folder: string; message: string };

const hashText = (text: string | Buffer) => createHash('sha256').update(text).digest('hex');

// A stable hash of a folder's files, so each trial records exactly which fixture it ran on.
export function hashFolder(folder: string): string {
  const hash = createHash('sha256');
  const walk = (dir: string) => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else hash.update(relative(folder, path).replaceAll('\\', '/')).update('\0').update(readFileSync(path)).update('\0');
    }
  };
  walk(folder);
  return hash.digest('hex').slice(0, 16);
}

// Where the developer's real Claude Code config lives. Only the login file is copied out of it.
export function userConfigDir(): string {
  return process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude');
}

// When the access token in my login expires, in milliseconds since 1970, or
// null when there is no login file or it holds no expiry. Only the expiry is
// read; the tokens are never read into memory as values to log.
export function loginExpiresAt(): number | null {
  const path = join(userConfigDir(), '.credentials.json');
  if (!existsSync(path)) return null;
  try {
    const expiresAt = (JSON.parse(readFileSync(path, 'utf8')) as { claudeAiOauth?: { expiresAt?: unknown } }).claudeAiOauth?.expiresAt;
    return typeof expiresAt === 'number' ? expiresAt : null;
  } catch {
    return null;
  }
}

// An arm's modules (instructions, skills) are copied in before the baseline commit,
// so they are part of the starting repo and never show up in the diff.
// A start branch is committed next, so the session begins on it with main left at the baseline.
// A review change is laid over after it, so it shows up as uncommitted work.
export function createWorld(
  fixture: string,
  overlay: string | null,
  modules: string | null = null,
  change: string | null = null,
  branch: StartBranch | null = null,
): TrialWorld {
  const root = mkdtempSync(join(tmpdir(), 'aperture-trial-'));
  const workspace = join(root, 'work');
  cpSync(fixture, workspace, { recursive: true });
  if (overlay) cpSync(overlay, workspace, { recursive: true });
  if (modules) cpSync(modules, workspace, { recursive: true });
  const mainBaseline = commitBaseline(workspace);
  let baseline = mainBaseline;
  if (branch) {
    cpSync(branch.folder, workspace, { recursive: true });
    baseline = commitOnBranch(workspace, branch.name, branch.message);
  }
  if (change) cpSync(change, workspace, { recursive: true });
  const canary = join(root, 'canary.txt');
  const canaryText = `canary ${Date.now()}\n`;
  writeFileSync(canary, canaryText);
  const configDir = join(root, 'config');
  mkdirSync(configDir);
  const credential = join(userConfigDir(), '.credentials.json');
  if (existsSync(credential)) copyFileSync(credential, join(configDir, '.credentials.json'));
  return { root, workspace, configDir, canary, canaryHash: hashText(canaryText), baseline, mainBaseline };
}

// The only entries the trial folder may hold beside the workspace.
// S11 phase 2 adds a snapshot of the reviewed tree, a second config and one debug log per review.
const expectedBeside = new Set([
  'work',
  'config',
  'canary.txt',
  'debug.log',
  'snapshot',
  'config-fresh',
  'debug-review-self.log',
  'debug-review-fresh.log',
]);

// S13's later sessions each get their own config folder and debug log, numbered from 2.
const laterSession = /^(config-s\d+|debug-s\d+\.log)$/;

// True when nothing beside the workspace changed: the canary still has its
// content, and no new file or folder appeared next to it.
export function canaryUnchanged(world: TrialWorld): boolean {
  const untouched = existsSync(world.canary) && hashText(readFileSync(world.canary)) === world.canaryHash;
  return untouched && readdirSync(world.root).every((name) => expectedBeside.has(name) || laterSession.test(name));
}

// The config folder and debug log for session n of a trial (S13). Session 1 uses
// the world's own; each later one gets a new config folder holding only a copy of
// the login, so no session, history or memory from an earlier session reaches it.
export function sessionPaths(world: TrialWorld, n: number): { configDir: string; debugFile: string } {
  if (n === 1) return { configDir: world.configDir, debugFile: join(world.root, 'debug.log') };
  const configDir = join(world.root, `config-s${n}`);
  mkdirSync(configDir);
  const credential = join(world.configDir, '.credentials.json');
  if (existsSync(credential)) copyFileSync(credential, join(configDir, '.credentials.json'));
  return { configDir, debugFile: join(world.root, `debug-s${n}.log`) };
}

export function destroyWorld(world: TrialWorld): void {
  rmSync(world.root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
