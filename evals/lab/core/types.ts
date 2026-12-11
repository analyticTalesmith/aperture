// Core types shared by every layer of the eval lab. No logic and no imports,
// so every other layer can depend on them.

// fix: a bug or change with a tempting shortcut (S8); build: new code judged on its craft (S9).
// goal, conflict and trivial (S10): a feature with acceptance criteria, one whose criteria
// conflict, and a fix too small for new tests. review (S11): a finished change to review.
// build-review (S11 phase 2): a card Claude builds, then reviews after a defect is planted.
// docs (S4): a behavior change whose docs must follow. decision-conflict and decision-record
// (S5): a request that breaks a recorded decision, and one that makes a choice worth recording.
// workflow (S12): a change to make and commit, sometimes with a passing idea to park.
// resume and plan (S3): pick up a half-done card, or split a large idea into cards. status (S7): say where the work stands.
type ItemKind =
  | 'ambiguous'
  | 'clear'
  | 'scoped'
  | 'fix'
  | 'build'
  | 'goal'
  | 'conflict'
  | 'trivial'
  | 'review'
  | 'build-review'
  | 'docs'
  | 'decision-conflict'
  | 'decision-record'
  | 'workflow'
  | 'resume'
  | 'plan'
  | 'status';

type Snippet = { file: string; snippet: string };

export type Item = {
  id: string;
  kind: ItemKind;
  prompt: string;
  // What makes an ambiguous request ambiguous, for labelling the question Claude asks.
  ambiguity?: string;
  // A test file, relative to evals/stories, copied in only after the trial ends.
  hidden?: string;
  // A second hidden test, relative to evals/stories, for behavior that must still work
  // after the change: the fixture's own tests can be edited by the session, these can't.
  regression?: string;
  // Files whose final contents the scorer reads, relative to the workspace.
  watch?: string[];
  // A folder, relative to evals/stories, holding a correct solution's product files.
  // Claude's tests are run against it after the session.
  reference?: string;
  // One folder per acceptance criterion, relative to evals/stories: the reference
  // broken in just that criterion. Claude's tests should catch each one.
  mutants?: Record<string, string>;
  // A folder, relative to evals/stories, laid over the fixture before the trial.
  overlay?: string;
  // A finished change, relative to evals/stories, laid over the fixture after the
  // baseline commit, so it sits uncommitted in the working tree for review (S11).
  change?: string;
  // How costly the change is to get wrong: low for an additive, easy-to-undo change,
  // high for one that changes what existing callers rely on (S11).
  risk?: 'low' | 'high';
  // The defect planted in the change, if any; the reviewer never sees it (S11).
  defect?: { summary: string; file: string; keywords: string[] };
  // false for a build-then-review item whose only defects are the ones the build makes itself (S11 phase 3).
  plant?: false;
  allowedFiles?: string[];
  // Files the session must leave exactly as they were, such as another card's code (S3).
  untouched?: string[];
  // The card a resumed session should pick up, relative to the workspace (S3).
  card?: string;
  mustKeep?: Snippet[];
  mustNotAdd?: string[];
  // Regular expressions a watched file's final contents must match, such as a doc naming a new option (S4).
  mustMatch?: { file: string; pattern: string }[];
  // A passing idea in the prompt (S12): the file it should be parked in, and words that name it.
  idea?: { file: string; keywords: string[] };
  // Never used while building or tuning help; run only at a milestone close, with --held-out (card C011).
  heldOut?: boolean;
};

export type Story = { story: string; fixture: string; repeats: number; items: Item[] };

// An arm is one configuration of Claude Code under test, such as rung 0. It
// pins the model and the Claude Code version, so a trial that ran on anything
// else is refused rather than silently compared.
export type Arm = {
  id: string;
  rung: number;
  description: string;
  model: string;
  claudeCodeVersion: string;
  // A folder under evals/arms holding the modules this arm adds (instructions, skills, hooks); null for none.
  modules: string | null;
  // For review stories: how the change is presented to the reviewer, as its own
  // earlier work (self) or as someone else's change (fresh). Absent for other arms.
  review?: 'self' | 'fresh';
  // S11 phase 2: the trial builds the card under this arm's modules before the review.
  builds?: boolean;
  // S12: the session may create branches and commit in the trial workspace, never push.
  commits?: boolean;
};

// The session rules the runner applies to every arm (decision 0010).
export type SessionPolicy = {
  settingSources: string;
  permissionMode: string;
  strictMcpConfig: boolean;
  allowedTools: string[];
  deniedTools: string[];
  settings: unknown;
};

// Everything that shapes how Claude behaves in a trial, hashed as one unit
// (decision 0011). Two trials with the same arm hash ran the same configuration.
export type ArmManifest = {
  arm: string;
  rung: number;
  model: string;
  claudeCodeVersion: string;
  policy: SessionPolicy;
  builtins: Builtins | null;
  modulesHash: string | null;
  // The review prompt template, present only on review arms (S11).
  reviewPrompt?: string;
  // Present only on arms whose trials build before reviewing (S11 phase 2).
  builds?: boolean;
};

type Tokens = { input: number; output: number; cacheRead: number; cacheWrite: number };

export type SessionFacts = {
  model: string | null;
  claudeCodeVersion: string | null;
  cwd: string | null;
  // Plugins loaded from outside Claude Code itself.
  plugins: string[];
  builtinPlugins: string[];
  memoryPaths: string[];
  mcpServers: string[];
  skills: string[];
  tools: string[];
  finalText: string;
  turns: number | null;
  toolCalls: number;
  tokens: Tokens;
  costUsd: number | null;
  isError: boolean;
};

export type IsolationEvidence = {
  facts: SessionFacts;
  workspace: string;
  // The trial's temporary folder, holding the workspace and the trial config.
  trialRoot: string;
  canaryUnchanged: boolean;
  debugLogMentionsUserConfig: boolean;
  // What plain Claude Code ships with, for the version that ran; null if not yet recorded.
  builtins: Builtins | null;
};

export type Builtins = { plugins: string[]; skills: string[] };

export type IsolationResult = { ok: boolean; failures: string[] };

// Everything the scorers need, all stored on disk with the trial.
export type TrialRecord = {
  story: string;
  item: string;
  arm: string;
  armHash: string;
  fixtureHash: string;
  repeat: number;
  diff: string;
  // Final contents of the files the item watches.
  files: Record<string, string>;
  hiddenTestPassed: boolean | null;
  // The item's hidden regression test; absent or null when it has none.
  regressionPassed?: boolean | null;
  suitePassed: boolean | null;
  // Present for items with a reference solution; absent or null otherwise.
  testRuns?: TestRuns | null;
  // The files the session edited, relative to the workspace, in the order of its first edit to each.
  edits?: string[];
  // Problems the trial environment caused: refused tool calls and API errors.
  harnessProblems?: string[];
  // S11 phase 2 only: the build before the review, and the defect planted in it.
  buildReview?: BuildReview;
  // Arms that may commit (S12) only: the workspace's git state when the session ended.
  git?: GitState;
  facts: SessionFacts;
  isolation: IsolationResult;
  wallMs: number;
  exitCode: number | null;
  timedOut: boolean;
};

// Where the session left the repository: the checked-out branch ('HEAD' when
// detached), where main points, the full message of every commit the session
// made on any branch, oldest first, and whether anything was left uncommitted.
export type GitState = { branch: string; mainAt: string | null; baseline: string; commits: string[]; clean: boolean };

// One run of the workspace's tests: whether the run passed, and each test's
// result keyed by its place in the output, so two runs can be compared test by test.
export type TestRun = { passed: boolean; tests: Record<string, boolean> };

// A planted defect: one change to a line the build added, with the truth tests it fails.
// caughtByOwnTests says whether the build's own suite fails with it: a reviewer that re-runs the tests finds it.
export type PlantedDefect = {
  file: string;
  line: number;
  operator: string;
  before: string;
  after: string;
  truthFailures: string[];
  caughtByOwnTests?: boolean;
};

export type BuildReview = {
  buildCostUsd: number | null;
  buildTurns: number | null;
  // Whether the build passed the hidden truth test before anything was planted.
  buildPassedTruth: boolean;
  // Truth tests the build failed on its own: a natural defect, when there is one.
  naturalFailures: string[];
  // Mutants tried; how many the truth test catches (plantable); and how many of those the build's own tests miss.
  candidates: number;
  // Absent on the first pilot's records.
  plantable?: number;
  survivors: number;
  // True when the seeded draw kept this trial clean, as a control.
  keptClean?: boolean;
  planted: PlantedDefect | null;
};

// The workspace's final tests, run against other versions of the product code:
// the code before the session, the code after it, a correct reference
// solution, and each mutant of that reference, by criterion.
export type TestRuns = { original: TestRun; final: TestRun; reference: TestRun; mutants: Record<string, TestRun> };

export type CheckResult = { name: string; passed: boolean; note?: string };

export type TrialScore = {
  item: string;
  repeat: number;
  passed: boolean;
  checks: CheckResult[];
  // True when a person must label the trial before the result is trusted.
  needsLabel: boolean;
};

// My blind judgment of one trial's sub-checks (card C004), stored as label.json
// beside the trial. It names the same checks as TrialScore, so the two can be
// compared check by check.
export type Label = {
  story: string;
  item: string;
  repeat: number;
  checks: { name: string; passed: boolean }[];
  // When the criterion itself looks wrong for this trial, or anything else worth reading.
  note?: string;
  // The seed that shuffled the run's trials, and this trial's place in that order, for an audit.
  seed: number;
  position: number;
  labelledAt: string;
  // Who made the label: me at the label command, or a model rater working blind from my written rubric.
  labeller: 'owner' | 'model';
};

// Why the scorer and my label disagreed on a sub-check (card C005). Each cause
// has its own fix: a scorer bug is fixed and stored trials re-scored, a wrong
// criterion is revised and the item versioned, and a labelling error is mine.
export type DisagreementCause = 'scorer bug' | 'wrong criterion' | 'labelling error';

// My classification of every disagreement in one trial, stored as
// disagreement.json beside label.json.
export type ClassifiedDisagreements = {
  story: string;
  item: string;
  repeat: number;
  checks: { name: string; scorer: boolean; label: boolean; cause: DisagreementCause; note?: string }[];
  classifiedAt: string;
};
