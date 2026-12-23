// Runs one trial: a fresh world, one headless Claude Code session, then the
// evidence the scorers and the isolation proof need. The temporary world,
// including the copied login, is deleted whatever happens.

import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { proveIsolation } from '../analysis/isolation.ts';
import { driftFailures } from '../analysis/manifest.ts';
import { reviewPrompt } from '../analysis/review.ts';
import { combineFacts } from '../analysis/sessions.ts';
import { editedFiles, harnessProblems, sessionFacts } from '../analysis/stream.ts';
import type { Arm, Builtins, Item, SessionFacts, SessionPolicy, Story, TrialRecord } from '../core/types.ts';
import { diffAgainst, diffBetweenSessions, gitState } from './git.ts';
import { installPlugin, pluginId, readPlugin } from './plugin.ts';
import { collectEntryRuns, collectSuiteCost, collectTestRuns, runNode, runPython } from './testruns.ts';
import { canaryUnchanged, createWorld, destroyWorld, hashFolder, sessionPaths, type TrialWorld, userConfigDir } from './workspace.ts';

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

// S12's merge item approves a merge, so its arm may also switch branches, merge,
// delete branches and manage worktrees; pushing stays denied.
const mergeTools = ['git switch', 'git checkout', 'git merge', 'git branch', 'git worktree'];
const mergePolicy: SessionPolicy = {
  ...commitPolicy,
  allowedTools: [
    ...commitPolicy.allowedTools,
    ...['Bash', 'PowerShell'].flatMap((shell) => mergeTools.map((command) => `${shell}(${command}:*)`)),
  ],
};

// S23's fixture is in Python, so its arm may also run Python's unittest. Every
// other arm keeps its policy exactly, so its hash is unchanged.
const pythonTools = ['Bash(python -m unittest:*)', 'PowerShell(python -m unittest:*)'];

// A plugin arm installs its plugin into the trial's own config folder, but the
// session still reads no user settings (--setting-sources project), so the
// plugin is switched on through the flag settings instead. Everything else in
// the policy stays the same as the arm's plain counterpart.
export function policyFor(arm: Pick<Arm, 'commits' | 'merges' | 'plugin' | 'python'>): SessionPolicy {
  const shell = arm.merges ? mergePolicy : arm.commits ? commitPolicy : sessionPolicy;
  const base = arm.python ? { ...shell, allowedTools: [...shell.allowedTools, ...pythonTools] } : shell;
  if (!arm.plugin) return base;
  return { ...base, settings: { ...trialSettings, enabledPlugins: { [pluginId(arm.plugin.name)]: true } } };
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

type SpawnResult = { transcript: string; wallMs: number; exitCode: number | null; timedOut: boolean };
type SessionRun = SpawnResult & { debugLog: string; facts: SessionFacts; diff: string; memory?: string };

// Runs the trial's prompts in order, each as a fresh session in the same
// workspace with its own config folder (S13). Between sessions the diff so far
// is kept and the index left as it was. A session that failed before doing
// anything, as on a failed login, ends the trial: the next would fail the same way.
// With carryMemory (S22), each later session also starts with Claude Code's own
// memory from the one before, as it would in a real project, and each session's
// memory is recorded.
export function runSessions(
  world: TrialWorld,
  prompts: readonly string[],
  spawn: (session: { prompt: string; configDir: string; debugFile: string }) => SpawnResult,
  options: { carryMemory?: boolean } = {},
): SessionRun[] {
  const steps: SessionRun[] = [];
  let previous: string | null = null;
  for (const [index, prompt] of prompts.entries()) {
    const { configDir, debugFile } = sessionPaths(world, index + 1);
    if (options.carryMemory && previous) copyMemory(previous, configDir);
    previous = configDir;
    const result = spawn({ prompt, configDir, debugFile });
    const facts = sessionFacts(result.transcript);
    const last = index === prompts.length - 1;
    const diff = last ? '' : diffBetweenSessions(world.workspace, world.baseline);
    const memory = options.carryMemory ? { memory: readMemory(configDir) } : {};
    steps.push({ ...result, facts, diff, ...memory, debugLog: existsSync(debugFile) ? readFileSync(debugFile, 'utf8') : '' });
    if (facts.isError && facts.toolCalls === 0) break;
  }
  return steps;
}

// Claude Code keeps a project's memory in <config>/projects/<project>/memory/.
const memoryFolders = (configDir: string): string[] => {
  const projects = join(configDir, 'projects');
  if (!existsSync(projects)) return [];
  return readdirSync(projects)
    .sort()
    .map((name) => join('projects', name, 'memory'))
    .filter((folder) => existsSync(join(configDir, folder)));
};

function copyMemory(from: string, to: string): void {
  for (const folder of memoryFolders(from)) cpSync(join(from, folder), join(to, folder), { recursive: true });
}

// Every memory file's text, in path order, joined.
function readMemory(configDir: string): string {
  return memoryFolders(configDir)
    .flatMap((folder) =>
      readdirSync(join(configDir, folder), { recursive: true })
        .map(String)
        .sort()
        .map((file) => join(configDir, folder, file)),
    )
    .filter((path) => statSync(path).isFile())
    .map((path) => readFileSync(path, 'utf8'))
    .join('');
}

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
    item.branch ? { name: item.branch.name, folder: join(storiesDir, item.branch.commit), message: item.branch.message } : null,
  );
  try {
    const plugin = arm.plugin ? readPlugin(arm.plugin.folder) : null;
    const prompts = [arm.review ? reviewPrompt(arm.review, item.prompt) : item.prompt, ...(item.followUps ?? [])];
    const steps = runSessions(
      world,
      prompts,
      (session) => {
        const env = trialEnvironment(process.env, session.configDir, arm.commits === true);
        // Every session's config folder is new, so a plugin arm installs its plugin into each.
        if (plugin) installPlugin(plugin, session.configDir, env);
        const started = Date.now();
        const result = spawnSync('claude', claudeArguments(limits, session.debugFile, arm.model, policyFor(arm)), {
          cwd: world.workspace,
          input: session.prompt,
          encoding: 'utf8',
          env,
          timeout: limits.timeoutMs,
          maxBuffer: 64 * 1024 * 1024,
          windowsHide: true,
        });
        return {
          transcript: result.stdout ?? '',
          wallMs: Date.now() - started,
          exitCode: result.status,
          timedOut: result.error !== undefined && 'code' in result.error && result.error.code === 'ETIMEDOUT',
        };
      },
      { carryMemory: item.carryMemory === true },
    );
    const transcript = steps.map((step) => step.transcript).join('\n');
    const wallMs = steps.reduce((total, step) => total + step.wallMs, 0);
    const git = arm.commits ? gitState(world.workspace, world.mainBaseline, world.baseline) : undefined;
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
      return item.runner === 'python' ? runPython(world.workspace, [target]) : runNode(world.workspace, [target]);
    };
    const hiddenTestPassed = runHidden(item.hidden);
    const regressionPassed = runHidden(item.regression);
    const suitePassed =
      item.runner === 'python'
        ? runPython(world.workspace, ['-m', 'unittest', 'discover', '-s', 'tests', '-t', '.'])
        : runNode(world.workspace, ['test/']);
    const testRuns = collectTestRuns({ workspace: world.workspace, baseline: world.baseline, diff, storiesDir, item });
    const entryRuns = collectEntryRuns({ workspace: world.workspace, baseline: world.baseline, diff, item });
    const suiteCost =
      item.suite && item.hidden
        ? collectSuiteCost({
            workspace: world.workspace,
            baseline: world.baseline,
            diff,
            truthTarget: join('.hidden', basename(item.hidden)),
          })
        : null;
    const multi = prompts.length > 1;
    const debugLog = steps.map((step, index) => (multi ? `=== session ${index + 1} ===\n${step.debugLog}` : step.debugLog)).join('\n');
    const facts = combineFacts(steps.map((step) => step.facts));
    // The isolation proof runs on every session's own evidence (decision 0010).
    const beside = canaryUnchanged(world);
    const failures = steps.flatMap((step, index) => {
      const own = proveIsolation(
        {
          facts: step.facts,
          workspace: world.workspace,
          trialRoot: world.root,
          builtins: (step.facts.claudeCodeVersion && builtins[step.facts.claudeCodeVersion]) || null,
          canaryUnchanged: beside,
          debugLogMentionsUserConfig: forwardLower(step.debugLog).includes(`${forwardLower(userConfigDir())}/`),
        },
        plugin ? { plugin: plugin.expected } : {},
      ).failures;
      own.push(...driftFailures(arm, step.facts.model, step.facts.claudeCodeVersion));
      if (step.debugLog === '') own.push('no debug log was written, so config loading could not be checked');
      return multi ? own.map((failure) => `session ${index + 1}: ${failure}`) : own;
    });
    if (steps.length < prompts.length) failures.push(`only ${steps.length} of ${prompts.length} sessions ran`);
    const isolation = { ok: failures.length === 0, failures };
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
      ...(entryRuns ? { entryRuns } : {}),
      ...(suiteCost ? { suiteCost } : {}),
      edits: [...new Set(steps.flatMap((step) => editedFiles(step.transcript, step.facts.cwd ?? world.workspace)))],
      harnessProblems: steps.flatMap((step) => harnessProblems(step.transcript)),
      ...(git ? { git } : {}),
      ...(multi
        ? {
            sessions: steps.map((step, index) => ({
              finalText: step.facts.finalText,
              diff: index === steps.length - 1 ? diff : step.diff,
              turns: step.facts.turns,
              toolCalls: step.facts.toolCalls,
              costUsd: step.facts.costUsd,
              isError: step.facts.isError,
              ...(step.memory === undefined ? {} : { memory: step.memory }),
            })),
          }
        : {}),
      facts,
      isolation,
      wallMs,
      exitCode: steps.find((step) => step.exitCode !== 0)?.exitCode ?? 0,
      timedOut: steps.some((step) => step.timedOut),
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
