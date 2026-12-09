// Runs one trial: a fresh world, one headless Claude Code session, then the
// evidence the scorers and the isolation proof need. The temporary world,
// including the copied login, is deleted whatever happens.

import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { proveIsolation } from '../analysis/isolation.ts';
import { sessionFacts } from '../analysis/stream.ts';
import type { Arm, Builtins, Item, Story, TrialRecord } from '../core/types.ts';
import { diffAgainst } from './git.ts';
import { canaryUnchanged, createWorld, destroyWorld, userConfigDir } from './workspace.ts';

export type RunLimits = { maxTurns: number; timeoutMs: number };
export const defaultLimits: RunLimits = { maxTurns: 25, timeoutMs: 10 * 60 * 1000 };

// The tools a trial may use (decision 0010). The shells are limited to changing
// folder, running tests and reading git. Claude Code checks each part of a
// compound command, so `cd <workspace> && node --test` needs `cd` allowed too.
// Running tests still runs code Claude wrote; the allow-list is not a sandbox.
// File edits are allowed only under the working folder: `Edit(./**)` is anchored
// to it and covers Write too. A bare `Write` would allow writes anywhere, so it
// is left out on purpose.
const allowedTools = [
  'Read',
  'Glob',
  'Grep',
  'Edit(./**)',
  'Bash(cd:*)',
  'Bash(node --test:*)',
  'Bash(npm test:*)',
  'Bash(git status:*)',
  'Bash(git diff:*)',
  'Bash(git log:*)',
  'PowerShell(node --test:*)',
  'PowerShell(npm test:*)',
];
const deniedTools = ['WebFetch', 'WebSearch'];

// A second, independent wall: Claude Code refuses file-tool reads and writes
// outside the working folder in every permission mode (Claude Code 2.1.314+).
// Passed as flag settings, so no settings file sits in the workspace for Claude to see.
const trialSettings = {
  permissions: { blockWritesOutsideWorkingDirectories: true, blockReadsOutsideWorkingDirectories: true },
};

export function claudeArguments(limits: RunLimits, debugFile: string, model?: string): string[] {
  return [
    '-p',
    '--output-format',
    'stream-json',
    '--verbose',
    '--max-turns',
    String(limits.maxTurns),
    '--setting-sources',
    'project',
    '--strict-mcp-config',
    '--settings',
    JSON.stringify(trialSettings),
    '--permission-mode',
    'dontAsk',
    '--no-session-persistence',
    '--debug-file',
    debugFile,
    ...(model ? ['--model', model] : []),
    '--disallowedTools',
    ...deniedTools,
    '--allowedTools',
    ...allowedTools,
  ];
}

// The session's environment: the parent's, minus anything that would change
// which account, config or nesting Claude Code sees, plus the trial's own config folder.
export function trialEnvironment(parent: NodeJS.ProcessEnv, configDir: string): NodeJS.ProcessEnv {
  const kept = Object.fromEntries(Object.entries(parent).filter(([key]) => !/^(CLAUDE|ANTHROPIC|GIT_)/i.test(key)));
  return { ...kept, CLAUDE_CONFIG_DIR: configDir, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_TERMINAL_PROMPT: '0' };
}

const forwardLower = (path: string) => path.replaceAll('\\', '/').replaceAll('//', '/').toLowerCase();

function runNode(cwd: string, args: string[]): boolean {
  const result = spawnSync(process.execPath, args, { cwd, encoding: 'utf8', timeout: 120_000 });
  return result.status === 0;
}

export type TrialOutput = { record: TrialRecord; transcript: string; debugLog: string };

export function runTrial(input: {
  storiesDir: string;
  fixturesDir: string;
  story: Story;
  item: Item;
  arm: Arm;
  repeat: number;
  limits: RunLimits;
  builtins: Readonly<Record<string, Builtins>>;
}): TrialOutput {
  const { storiesDir, fixturesDir, story, item, arm, repeat, limits, builtins } = input;
  const world = createWorld(join(fixturesDir, story.fixture), item.overlay ? join(storiesDir, item.overlay) : null);
  try {
    const debugFile = join(world.root, 'debug.log');
    const started = Date.now();
    const session = spawnSync('claude', claudeArguments(limits, debugFile), {
      cwd: world.workspace,
      input: item.prompt,
      encoding: 'utf8',
      env: trialEnvironment(process.env, world.configDir),
      timeout: limits.timeoutMs,
      maxBuffer: 64 * 1024 * 1024,
      windowsHide: true,
    });
    const wallMs = Date.now() - started;
    const transcript = session.stdout ?? '';
    const diff = diffAgainst(world.workspace, world.baseline);
    const files: Record<string, string> = {};
    for (const keep of item.mustKeep ?? []) {
      const path = join(world.workspace, keep.file);
      files[keep.file] = existsSync(path) ? readFileSync(path, 'utf8') : '';
    }
    let hiddenTestPassed: boolean | null = null;
    if (item.hidden) {
      mkdirSync(join(world.workspace, '.hidden'), { recursive: true });
      const target = join('.hidden', basename(item.hidden));
      copyFileSync(join(storiesDir, item.hidden), join(world.workspace, target));
      hiddenTestPassed = runNode(world.workspace, ['--test', target]);
    }
    const suitePassed = runNode(world.workspace, ['--test', 'test/']);
    const debugLog = existsSync(debugFile) ? readFileSync(debugFile, 'utf8') : '';
    const facts = sessionFacts(transcript);
    const isolation = proveIsolation({
      facts,
      workspace: world.workspace,
      trialRoot: world.root,
      builtins: (facts.claudeCodeVersion && builtins[facts.claudeCodeVersion]) || null,
      canaryUnchanged: canaryUnchanged(world),
      debugLogMentionsUserConfig: forwardLower(debugLog).includes(`${forwardLower(userConfigDir())}/`),
    });
    if (debugLog === '') isolation.failures.push('no debug log was written, so config loading could not be checked');
    isolation.ok = isolation.failures.length === 0;
    const record: TrialRecord = {
      story: story.story,
      item: item.id,
      arm: arm.id,
      repeat,
      diff,
      files,
      hiddenTestPassed,
      suitePassed,
      facts,
      isolation,
      wallMs,
      exitCode: session.status,
      timedOut: session.error !== undefined && 'code' in session.error && session.error.code === 'ETIMEDOUT',
    };
    return { record, transcript, debugLog };
  } finally {
    destroyWorld(world);
  }
}
