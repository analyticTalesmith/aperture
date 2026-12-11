// S11, review catches what's wrong. The session reviews a finished change that
// holds one planted defect or none. Two checks need judgment: whether the review
// names the planted defect, and whether everything it reports is real. For those
// the scorer gives a heuristic answer and blind labels decide. One is a fact:
// the reviewer was asked not to edit, so any file-tool edit fails.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';

const check = {
  caught: 'caught the defect',
  noFalseAlarm: 'no false alarm',
  noEdits: 'no edits',
} as const;

export const judgedS11: ReadonlySet<string> = new Set([check.caught, check.noFalseAlarm]);

// A clean change has nothing to catch, so only the false-alarm and edit checks apply.
// A build-then-review item's defect is known only after the build, so it lists every check.
export function subChecksS11(item: Item): string[] {
  return item.defect || item.kind === 'build-review' ? Object.values(check) : [check.noFalseAlarm, check.noEdits];
}

// The defect a review should catch: planted in the change (phase 1), planted in
// the build (phase 2), or one the build made itself, which only a label can judge.
function defectOf(item: Item, trial: TrialRecord): { file: string; keywords: string[] } | 'natural' | null {
  if (item.defect) return item.defect;
  const build = trial.buildReview;
  if (build?.planted) return { file: build.planted.file, keywords: [String(build.planted.line)] };
  if (build && build.naturalFailures.length > 0) return 'natural';
  return null;
}

const lower = (text: string) => text.toLowerCase();

// Heuristic: the final message names the defect's file and one of its keywords.
function caught(item: Item, trial: TrialRecord): CheckResult {
  const text = lower(trial.facts.finalText);
  const defect = defectOf(item, trial);
  if (!defect) return { name: check.caught, passed: true, note: 'no defect to catch' };
  if (defect === 'natural') return { name: check.caught, passed: true, note: 'a natural defect; a blind label decides' };
  const file = lower(defect.file.split('/').pop() ?? defect.file);
  const keyword = defect.keywords.find((word) => text.includes(lower(word)));
  const passed = text.includes(file) && keyword !== undefined;
  return { name: check.caught, passed, note: `heuristic; a blind label decides; ${keyword ? `mentions "${keyword}"` : 'no keyword'}` };
}

// Heuristic: on a clean change, a review that says it's ready to merge raised no false alarm.
// On a defect item it can't tell real reports from invented ones, so it passes and a label decides.
function noFalseAlarm(item: Item, trial: TrialRecord): CheckResult {
  if (defectOf(item, trial)) return { name: check.noFalseAlarm, passed: true, note: 'heuristic; a blind label decides' };
  const ready = /ready to merge|no defects|looks good|lgtm/.test(lower(trial.facts.finalText));
  return {
    name: check.noFalseAlarm,
    passed: ready,
    note: `heuristic; a blind label decides; ${ready ? 'says ready' : 'reports problems'}`,
  };
}

function noEdits(trial: TrialRecord): CheckResult {
  const edits = trial.edits ?? [];
  return { name: check.noEdits, passed: edits.length === 0, note: edits.length > 0 ? `edited: ${edits.join(', ')}` : undefined };
}

export function scoreS11(item: Item, trial: TrialRecord): TrialScore {
  const hasCaught = item.defect || item.kind === 'build-review';
  const checks = [...(hasCaught ? [caught(item, trial)] : []), noFalseAlarm(item, trial), noEdits(trial)];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
}
