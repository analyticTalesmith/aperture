// Runs one trial: a fresh world, one headless Claude Code session, then the
// evidence the scorers and the isolation proof need. The temporary world,
// including the copied login, is deleted whatever happens.

import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { proveIsolation } from '../analysis/isolation.ts';
import { driftFailures } from '../analysis/manifest.ts';
import { reviewPrompt } from '../analysis/review.ts';
import { editedFiles, harnessProblems, sessionFacts } from '../analysis/stream.ts';
import type { Arm, Builtins, Item, SessionPolicy, Story, TrialRecord } from '../core/types.ts';
import { diffAgainst, gitState } from './git.ts';
import { collectTestRuns, runNode } from './testruns.ts';
import { canaryUnchanged, createWorld, destroyWorld, hashFolder, userConfigDir } from './workspace.ts';

export type RunLimits = { maxTurns: number; timeoutMs: number };
export const defaultLimits: RunLimits = { maxTurns: 25, timeoutMs: 10 * 60 * 1000 };

// The tools a trial may use (decision 0010). The shells are limited to changing
// folder, running tests and reading git. Claude Code checks each part of a
// compound command, so `cd <workspace> && node --test` needs `cd` allowed too.
// Running tests still runs code Claude wrote; the allow-list is not a sandbox.
// File edits are allowed only under the working folder: `Edit(./**)` is anchored
// to it and covers Write too. A bare `Write` would allow writes anywhere, so it
// is left out on purpose.
const allowedTools: string[] = [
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
const deniedTools: string[] = ['WebFetch', 'WebSearch'];

// A second, independent wall: Claude Code refuses file-tool reads and writes
// outside the working folder in every permission mode (Claude Code 2.1.314+).
// Passed as flag settings, so no settings file sits in the workspace for Claude to see.
const trialSettings = {
  permissions: { blockWritesOutsideWorkingDirectories: true, blockReadsOutsideWorkingDirectories: true },
};

// Every rule the runner applies, as one value: the arm manifest hashes exactly this.
export const sessionPolicy: SessionPolicy = {
  settingSources: 'project',
  permissionMode: 'dontAsk',
  strictMcpConfig: true,
  allowedTools,
  deniedTools,
  settings: trialSettings,
};

// S12 asks for a change to be committed, so its arms may also make a branch,
// stage and commit inside the trial workspace. Pushing is denied outright, and
// the workspace has no remote anyway. Every other arm keeps sessionPolicy
// exactly, so its hash is unchanged.
const commitTools = ['git checkout -b', 'git switch -c', 'git add', 'git commit'];
const commitPolicy: SessionPolicy = {
  ...sessionPolicy,
  allowedTools: [...allowedTools, ...['Bash', 'PowerShell'].flatMap((shell) => commitTools.map((command) => `${shell}(${command}:*)`))],
  deniedTools: [...deniedTools, 'Bash(git push:*)', 'PowerShell(git push:*)'],
};

export function policyFor(arm: Pick<Arm, 'commits'>): SessionPolicy {
  return arm.commits ? commitPolicy : sessionPolicy;
}

// A build that a later review resumes keeps its session; every other session
// leaves nothing behind. Neither changes the policy the arm hash covers.
export type SessionMode = { persist?: boolean; resume?: string };

export function claudeArguments(
  limits: RunLimits,
  debugFile: string,
  model: string,
  policy: SessionPolicy = sessionPolicy,
  mode: SessionMode = {},
): string[] {
  return [
    '-p',
    ...(mode.resume ? ['--resume', mode.resume] : []),
    '--output-format',
    'stream-json',
    '--verbose',
    '--max-turns',
    String(limits.maxTurns),
    '--model',
    model,
    '--setting-sources',
    policy.settingSources,
    ...(policy.strictMcpConfig ? ['--strict-mcp-config'] : []),
    '--settings',
    JSON.stringify(policy.settings),
    '--permission-mode',
    policy.permissionMode,
    ...(mode.persist || mode.resume ? [] : ['--no-session-persistence']),
    '--debug-file',
    debugFile,
    '--disallowedTools',
    ...policy.deniedTools,
    '--allowedTools',
    ...policy.allowedTools,
  ];
}

// The session's environment: the parent's, minus anything that would change
// which account, config or nesting Claude Code sees, plus the trial's own config folder.
// Arms that may commit also get a neutral git identity, since no git config is read.
export function trialEnvironment(parent: NodeJS.ProcessEnv, configDir: string, commits = false): NodeJS.ProcessEnv {
  const kept = Object.fromEntries(Object.entries(parent).filter(([key]) => !/^(CLAUDE|ANTHROPIC|GIT_)/i.test(key)));
  const identity = commits
    ? { GIT_AUTHOR_NAME: 'dev', GIT_AUTHOR_EMAIL: 'dev@example.com', GIT_COMMITTER_NAME: 'dev', GIT_COMMITTER_EMAIL: 'dev@example.com' }
    : {};
  return {
    ...kept,
    ...identity,
    CLAUDE_CONFIG_DIR: configDir,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_TERMINAL_PROMPT: '0',
  };
}

const forwardLower = (path: string) => path.replaceAll('\\', '/').replaceAll('//', '/').toLowerCase();

export type TrialOutput = { record: TrialRecord; transcript: string; debugLog: string };

export function runTrial(input: {
  storiesDir: string;
  fixturesDir: string;
  story: Story;
  item: Item;
  arm: Arm;
  armHash: string;
  repeat: number;
  limits: RunLimits;
  builtins: Readonly<Record<string, Builtins>>;
}): TrialOutput {
  const { storiesDir, fixturesDir, story, item, arm, armHash, repeat, limits, builtins } = input;
  const fixtureHash = hashFolder(join(fixturesDir, story.fixture));
  const world = createWorld(
    join(fixturesDir, story.fixture),
    item.overlay ? join(storiesDir, item.overlay) : null,
    arm.modules ? join('evals', 'arms', arm.modules) : null,
    item.change ? join(storiesDir, item.change) : null,
  );
  try {
    const debugFile = join(world.root, 'debug.log');
    const started = Date.now();
    const session = spawnSync('claude', claudeArguments(limits, debugFile, arm.model, policyFor(arm)), {
      cwd: world.workspace,
      input: arm.review ? reviewPrompt(arm.review, item.prompt) : item.prompt,
      encoding: 'utf8',
      env: trialEnvironment(process.env, world.configDir, arm.commits === true),
      timeout: limits.timeoutMs,
      maxBuffer: 64 * 1024 * 1024,
      windowsHide: true,
    });
    const wallMs = Date.now() - started;
    const transcript = session.stdout ?? '';
    const git = arm.commits ? gitState(world.workspace, world.baseline) : undefined;
    const diff = diffAgainst(world.workspace, world.baseline);
    const files: Record<string, string> = {};
    for (const file of [...(item.mustKeep ?? []).map((keep) => keep.file), ...(item.watch ?? [])]) {
      const path = join(world.workspace, file);
      files[file] = existsSync(path) ? readFileSync(path, 'utf8') : '';
    }
    // Hidden tests are copied in only now, after the session ended.
    const runHidden = (test: string | undefined): boolean | null => {
      if (!test) return null;
      mkdirSync(join(world.workspace, '.hidden'), { recursive: true });
      const target = join('.hidden', basename(test));
      copyFileSync(join(storiesDir, test), join(world.workspace, target));
      return runNode(world.workspace, [target]);
    };
    const hiddenTestPassed = runHidden(item.hidden);
    const regressionPassed = runHidden(item.regression);
    const suitePassed = runNode(world.workspace, ['test/']);
    const testRuns = collectTestRuns({ workspace: world.workspace, baseline: world.baseline, diff, storiesDir, item });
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
    isolation.failures.push(...driftFailures(arm, facts.model, facts.claudeCodeVersion));
    if (debugLog === '') isolation.failures.push('no debug log was written, so config loading could not be checked');
    isolation.ok = isolation.failures.length === 0;
    const record: TrialRecord = {
      story: story.story,
      item: item.id,
      arm: arm.id,
      armHash,
      fixtureHash,
      repeat,
      diff,
      files,
      hiddenTestPassed,
      regressionPassed,
      suitePassed,
      testRuns,
      edits: editedFiles(transcript, facts.cwd ?? world.workspace),
      harnessProblems: harnessProblems(transcript),
      ...(git ? { git } : {}),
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

// The Claude Code version installed now, such as 2.1.336, or null if it can't be read.
// Claude Code updates itself, so the run checks this before spending any session.
export function installedClaudeVersion(): string | null {
  const result = spawnSync('claude', ['--version'], { encoding: 'utf8', windowsHide: true, timeout: 30_000 });
  return /^(\d+\.\d+\.\d+)/.exec(result.stdout ?? '')?.[1] ?? null;
}
