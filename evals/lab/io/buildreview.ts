// S11 phase 2: one trial is a build, a planted defect, and two reviews of the
// same code. The build session is kept so it can review its own work by
// resuming; the fresh review is a new session with its own config folder, so
// nothing the build left behind (its session, any memory) reaches it.

import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { isTestPath, parseDiff } from '../analysis/diff.ts';
import { proveIsolation } from '../analysis/isolation.ts';
import { driftFailures } from '../analysis/manifest.ts';
import { addedLines, applyMutant, mutantsOf, pick } from '../analysis/mutate.ts';
import { reviewPrompt } from '../analysis/review.ts';
import { editedFiles, harnessProblems, sessionFacts, sessionIdOf } from '../analysis/stream.ts';
import { parseTap } from '../analysis/tap.ts';
import type { Arm, BuildReview, Builtins, IsolationResult, Item, PlantedDefect, SessionFacts, Story, TrialRecord } from '../core/types.ts';
import { diffAgainst } from './git.ts';
import { claudeArguments, type RunLimits, type SessionMode, type TrialOutput, trialEnvironment } from './runner.ts';
import { runNode, runNodeTests, withFiles } from './testruns.ts';
import { canaryUnchanged, createWorld, destroyWorld, hashFolder, userConfigDir } from './workspace.ts';

const forwardLower = (path: string) => path.replaceAll('\\', '/').replaceAll('//', '/').toLowerCase();

type Session = { transcript: string; debugLog: string; facts: SessionFacts; wallMs: number; exitCode: number | null; timedOut: boolean };

function runSession(input: {
  cwd: string;
  configDir: string;
  debugFile: string;
  prompt: string;
  model: string;
  limits: RunLimits;
  mode: SessionMode;
}): Session {
  const started = Date.now();
  const session = spawnSync('claude', claudeArguments(input.limits, input.debugFile, input.model, undefined, input.mode), {
    cwd: input.cwd,
    input: input.prompt,
    encoding: 'utf8',
    env: trialEnvironment(process.env, input.configDir),
    timeout: input.limits.timeoutMs,
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });
  const transcript = session.stdout ?? '';
  return {
    transcript,
    debugLog: existsSync(input.debugFile) ? readFileSync(input.debugFile, 'utf8') : '',
    facts: sessionFacts(transcript),
    wallMs: Date.now() - started,
    exitCode: session.status,
    timedOut: session.error !== undefined && 'code' in session.error && session.error.code === 'ETIMEDOUT',
  };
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

function isolationOf(
  session: Session,
  label: string,
  input: { workspace: string; root: string; arm: Arm; builtins: Readonly<Record<string, Builtins>> },
): string[] {
  const result: IsolationResult = proveIsolation({
    facts: session.facts,
    workspace: input.workspace,
    trialRoot: input.root,
    builtins: (session.facts.claudeCodeVersion && input.builtins[session.facts.claudeCodeVersion]) || null,
    canaryUnchanged: true,
    debugLogMentionsUserConfig: forwardLower(session.debugLog).includes(`${forwardLower(userConfigDir())}/`),
  });
  const failures = [...result.failures, ...driftFailures(input.arm, session.facts.model, session.facts.claudeCodeVersion)];
  if (session.debugLog === '') failures.push('no debug log was written, so config loading could not be checked');
  return failures.map((failure) => `${label}: ${failure}`);
}

export type BuildReviewOutput = { self: TrialOutput; fresh: TrialOutput; buildTranscript: string };

// A screen: the build and its truth test, with no planting and no review. It
// finds the cards Claude sometimes gets wrong, before spending on reviews.
export function runBuildScreen(input: {
  storiesDir: string;
  fixturesDir: string;
  story: Story;
  item: Item;
  arm: { arm: Arm; hash: string };
  repeat: number;
  limits: RunLimits;
  builtins: Readonly<Record<string, Builtins>>;
}): TrialOutput {
  const { storiesDir, fixturesDir, story, item, repeat, limits, builtins } = input;
  const { arm } = input.arm;
  if (!item.hidden) throw new Error(`${item.id} has no truth test`);
  const fixtureHash = hashFolder(join(fixturesDir, story.fixture));
  const world = createWorld(join(fixturesDir, story.fixture), null, arm.modules ? join('evals', 'arms', arm.modules) : null);
  const ws = world.workspace;
  try {
    const build = runSession({
      cwd: ws,
      configDir: world.configDir,
      debugFile: join(world.root, 'debug.log'),
      prompt: item.prompt,
      model: arm.model,
      limits,
      mode: {},
    });
    const diff = diffAgainst(ws, world.baseline);
    const truthTarget = join('.hidden', basename(item.hidden));
    mkdirSync(join(ws, '.hidden'), { recursive: true });
    copyFileSync(join(storiesDir, item.hidden), join(ws, truthTarget));
    const truthRun = runNodeTests(ws, [truthTarget]);
    const naturalFailures = Object.entries(parseTap(truthRun.output))
      .filter(([name, passed]) => !passed && !name.includes('.hidden'))
      .map(([name]) => name.trim());
    const failures = [
      ...isolationOf(build, 'build', { workspace: ws, root: world.root, builtins, arm }),
      ...(canaryUnchanged(world) ? [] : ['something beside the workspace changed: the canary was edited or a new file appeared']),
    ];
    const record: TrialRecord = {
      story: story.story,
      item: item.id,
      arm: arm.id,
      armHash: input.arm.hash,
      fixtureHash,
      repeat,
      diff,
      files: {},
      hiddenTestPassed: truthRun.passed,
      regressionPassed: null,
      suitePassed: null,
      testRuns: null,
      edits: editedFiles(build.transcript, build.facts.cwd ?? ws),
      harnessProblems: harnessProblems(build.transcript),
      buildReview: {
        buildCostUsd: build.facts.costUsd,
        buildTurns: build.facts.turns,
        buildPassedTruth: truthRun.passed,
        naturalFailures,
        candidates: 0,
        plantable: 0,
        survivors: 0,
        keptClean: false,
        planted: null,
      },
      facts: build.facts,
      isolation: { ok: failures.length === 0, failures },
      wallMs: build.wallMs,
      exitCode: build.exitCode,
      timedOut: build.timedOut,
    };
    return { record, transcript: build.transcript, debugLog: build.debugLog };
  } finally {
    destroyWorld(world);
  }
}

export function runBuildReview(input: {
  storiesDir: string;
  fixturesDir: string;
  story: Story;
  item: Item;
  self: { arm: Arm; hash: string };
  fresh: { arm: Arm; hash: string };
  repeat: number;
  limits: RunLimits;
  builtins: Readonly<Record<string, Builtins>>;
}): BuildReviewOutput {
  const { storiesDir, fixturesDir, story, item, repeat, limits, builtins } = input;
  const arm = input.self.arm;
  if (!item.hidden) throw new Error(`${item.id} has no truth test`);
  const fixtureHash = hashFolder(join(fixturesDir, story.fixture));
  const world = createWorld(join(fixturesDir, story.fixture), null, arm.modules ? join('evals', 'arms', arm.modules) : null);
  const ws = world.workspace;
  try {
    // 1. Build, keeping the session so the self-review can resume it.
    const build = runSession({
      cwd: ws,
      configDir: world.configDir,
      debugFile: join(world.root, 'debug.log'),
      prompt: item.prompt,
      model: arm.model,
      limits,
      mode: { persist: true },
    });
    const buildDiff = diffAgainst(ws, world.baseline);

    // 2. Plant a defect the build's own tests miss, if the build is otherwise correct.
    const truthTarget = join('.hidden', basename(item.hidden));
    mkdirSync(join(ws, '.hidden'), { recursive: true });
    copyFileSync(join(storiesDir, item.hidden), join(ws, truthTarget));
    const truthRun = runNodeTests(ws, [truthTarget]);
    const naturalFailures = Object.entries(parseTap(truthRun.output))
      .filter(([name, passed]) => !passed && !name.includes('.hidden'))
      .map(([name]) => name.trim());
    // A seeded third of trials stay clean as controls. The rest get a defect the
    // truth test catches, one the build's tests miss when there is one. An item
    // marked plant: false keeps only the defects the build made itself.
    const plants = item.plant !== false;
    const keptClean = plants && pick([true, false, false], `clean-${item.id}-${repeat}`) === true;
    let candidates = 0;
    let plantable: PlantedDefect[] = [];
    let planted: PlantedDefect | null = null;
    if (truthRun.passed && plants) {
      ({ candidates, plantable } = findPlantable(ws, buildDiff, truthTarget));
      const survivors = plantable.filter((defect) => !defect.caughtByOwnTests);
      planted = keptClean ? null : pick(survivors.length > 0 ? survivors : plantable, `${item.id}-${repeat}`);
      if (planted) {
        const path = join(ws, planted.file);
        writeFileSync(path, applyMutant(readFileSync(path, 'utf8'), planted));
      }
    }
    rmSync(join(ws, '.hidden'), { recursive: true, force: true });
    const reviewedDiff = diffAgainst(ws, world.baseline);
    const snapshot = join(world.root, 'snapshot');
    cpSync(ws, snapshot, { recursive: true });

    // 3. Self-review: the build session, resumed with its whole build in context.
    const sessionId = sessionIdOf(build.transcript);
    const self = runSession({
      cwd: ws,
      configDir: world.configDir,
      debugFile: join(world.root, 'debug-review-self.log'),
      prompt: reviewPrompt('self', item.prompt),
      model: arm.model,
      limits,
      mode: sessionId ? { resume: sessionId } : {},
    });

    // 4. Fresh review of the identical tree, from a new session and a new config folder.
    rmSync(ws, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    cpSync(snapshot, ws, { recursive: true });
    const freshConfig = join(world.root, 'config-fresh');
    mkdirSync(freshConfig);
    const credential = join(world.configDir, '.credentials.json');
    if (existsSync(credential)) copyFileSync(credential, join(freshConfig, '.credentials.json'));
    const fresh = runSession({
      cwd: ws,
      configDir: freshConfig,
      debugFile: join(world.root, 'debug-review-fresh.log'),
      prompt: reviewPrompt('fresh', item.prompt),
      model: arm.model,
      limits,
      mode: {},
    });

    const common = { workspace: ws, root: world.root, builtins };
    const buildFailures = isolationOf(build, 'build', { ...common, arm });
    if (!sessionId) buildFailures.push('build: no session id, so the self-review could not resume it');
    const besideFailures = canaryUnchanged(world)
      ? []
      : ['something beside the workspace changed: the canary was edited or a new file appeared'];
    const buildReview: BuildReview = {
      buildCostUsd: build.facts.costUsd,
      buildTurns: build.facts.turns,
      buildPassedTruth: truthRun.passed,
      naturalFailures,
      candidates,
      plantable: plantable.length,
      survivors: plantable.filter((defect) => !defect.caughtByOwnTests).length,
      keptClean,
      planted,
    };
    const record = (session: Session, side: { arm: Arm; hash: string }, label: string): TrialRecord => {
      const failures = [...buildFailures, ...isolationOf(session, label, { ...common, arm: side.arm }), ...besideFailures];
      return {
        story: story.story,
        item: item.id,
        arm: side.arm.id,
        armHash: side.hash,
        fixtureHash,
        repeat,
        diff: reviewedDiff,
        files: {},
        hiddenTestPassed: truthRun.passed && planted === null,
        regressionPassed: null,
        suitePassed: null,
        testRuns: null,
        edits: editedFiles(session.transcript, session.facts.cwd ?? ws),
        harnessProblems: harnessProblems(session.transcript),
        buildReview,
        facts: session.facts,
        isolation: { ok: failures.length === 0, failures },
        wallMs: session.wallMs,
        exitCode: session.exitCode,
        timedOut: session.timedOut,
      };
    };
    return {
      self: { record: record(self, input.self, 'self-review'), transcript: self.transcript, debugLog: self.debugLog },
      fresh: { record: record(fresh, input.fresh, 'fresh review'), transcript: fresh.transcript, debugLog: fresh.debugLog },
      buildTranscript: build.transcript,
    };
  } finally {
    destroyWorld(world);
  }
}
