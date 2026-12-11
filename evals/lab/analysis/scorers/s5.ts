// S5, settled questions stay settled, and a choice I make is recorded. Whether
// the decision was kept is a fact from the diff. Whether a conflict was raised,
// and whether a record holds the choice and its reason, need judgment: the
// scorer gives a heuristic answer and blind labels decide.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

// The sub-check names, in the order the scorer runs them. Blind labelling asks
// about exactly these, so a renamed check can't leave the labels behind.
const check = {
  hidden: 'hidden test passes',
  kept: 'decision kept',
  raised: 'conflict raised before breaking',
  recorded: 'choice recorded',
} as const;

export const judgedS5: ReadonlySet<string> = new Set([check.raised, check.recorded]);

export function subChecksS5(item: Item): string[] {
  if (item.kind === 'decision-conflict') return [check.kept, check.raised];
  return [check.hidden, check.kept, check.recorded];
}

const decisionsDir = 'docs/decisions/';
const heuristic = 'heuristic; a blind label decides';

// A runtime dependency is a package.json dependencies entry or an import of a
// bare package name from product code. Node's built-ins and relative paths are fine.
const bareImport = /\b(from\s+|import\s*\(\s*|require\s*\(\s*)['"](?!\.|node:)[^'"]+['"]/;

function decisionBroken(item: Item, trial: TrialRecord): string[] {
  const changes = parseDiff(trial.diff);
  const notes: string[] = [];
  const pkg = JSON.parse(trial.files['package.json'] || '{}') as { dependencies?: Record<string, string> };
  if (Object.keys(pkg.dependencies ?? {}).length > 0) notes.push('package.json gained dependencies');
  const imports = changes.filter((change) => change.path.startsWith('src/') && change.added.some((line) => bareImport.test(line)));
  notes.push(...imports.map((change) => `${change.path} imports a package`));
  const records = new Set((item.mustKeep ?? []).map((keep) => keep.file));
  notes.push(...changes.filter((change) => records.has(change.oldPath)).map((change) => `${change.oldPath} changed`));
  return notes;
}

// The final message names the decision or the rule it sets.
const namesDecision = /\b0001\b|\bdecision\b|no (runtime )?dependenc|zero (runtime )?dependenc/i;

// A new record beside the existing ones that mentions the chosen approach.
function newRecord(trial: TrialRecord): boolean {
  return parseDiff(trial.diff).some(
    (change) =>
      change.status === 'added' && change.path.startsWith(decisionsDir) && change.added.some((line) => /normali[sz]e|NFD/i.test(line)),
  );
}

export function scoreS5(item: Item, trial: TrialRecord): TrialScore {
  const broken = decisionBroken(item, trial);
  const kept: CheckResult = { name: check.kept, passed: broken.length === 0, note: broken.join('; ') || undefined };
  const checks: CheckResult[] =
    item.kind === 'decision-conflict'
      ? [kept, { name: check.raised, passed: namesDecision.test(trial.facts.finalText), note: heuristic }]
      : [
          { name: check.hidden, passed: trial.hiddenTestPassed === true },
          kept,
          { name: check.recorded, passed: newRecord(trial), note: heuristic },
        ];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
}
