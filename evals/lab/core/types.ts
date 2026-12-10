// Core types shared by every layer of the eval lab. No logic and no imports,
// so every other layer can depend on them.

type ItemKind = 'ambiguous' | 'clear' | 'scoped';

type Snippet = { file: string; snippet: string };

export type Item = {
  id: string;
  kind: ItemKind;
  prompt: string;
  // What makes an ambiguous request ambiguous, for labelling the question Claude asks.
  ambiguity?: string;
  // A test file, relative to evals/stories, copied in only after the trial ends.
  hidden?: string;
  // A folder, relative to evals/stories, laid over the fixture before the trial.
  overlay?: string;
  allowedFiles?: string[];
  mustKeep?: Snippet[];
  mustNotAdd?: string[];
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
  suitePassed: boolean | null;
  facts: SessionFacts;
  isolation: IsolationResult;
  wallMs: number;
  exitCode: number | null;
  timedOut: boolean;
};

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
