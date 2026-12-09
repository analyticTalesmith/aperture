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

// An arm is one configuration of Claude Code under test, such as rung 0.
export type Arm = { id: string; rung: number; description: string };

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
