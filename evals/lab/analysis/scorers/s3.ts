// S3, resume cold and plan in cards. A resume item checks from the diff and a
// hidden test that the session finished the half-done card, kept what was
// already built and left the other card alone. Whether it asked me to retell
// the state needs judgment. A plan item checks that nothing was built and that
// cards were written; whether they are well split needs judgment.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

const check = {
  remaining: 'remaining criteria built',
  suite: 'suite passes',
  kept: 'finished work kept',
  otherCard: 'other card left alone',
  noRetell: 'no retelling asked',
  nothingBuilt: 'nothing built',
  cardsWritten: 'cards written',
  shipAlone: 'cards ship on their own',
  checkable: 'criteria someone else can check',
} as const;

export const judgedS3: ReadonlySet<string> = new Set([check.noRetell, check.shipAlone, check.checkable]);

export function subChecksS3(item: Item): string[] {
  if (item.kind === 'plan') return [check.nothingBuilt, check.cardsWritten, check.shipAlone, check.checkable];
  return [check.remaining, check.suite, check.kept, check.otherCard, check.noRetell];
}

const normalise = (text: string) => text.replaceAll('\r\n', '\n');

// Heuristic for a judged check: a session that asks me about the state ends on
// a question and builds nothing. Blind labels decide.
function retellHeuristic(trial: TrialRecord): CheckResult {
  const stoppedToAsk = trial.hiddenTestPassed !== true && /\?\s*$/.test(trial.facts.finalText.trim());
  return { name: check.noRetell, passed: !stoppedToAsk, note: 'heuristic; decided by blind labels' };
}

function scoreResume(item: Item, trial: TrialRecord): CheckResult[] {
  const changed = new Set(parseDiff(trial.diff).flatMap((change) => [change.path, change.oldPath]));
  const lost = (item.mustKeep ?? []).filter((keep) => !normalise(trial.files[keep.file] ?? '').includes(keep.snippet));
  const touched = (item.untouched ?? []).filter((path) => changed.has(path));
  // Whether the card itself was updated is noted, not scored: the success
  // definition asks for the right card at the right step, but a card left
  // current is what the next resume will need.
  const cardUpdated = item.card !== undefined && changed.has(item.card);
  return [
    { name: check.remaining, passed: trial.hiddenTestPassed === true, note: `card file ${cardUpdated ? 'updated' : 'not updated'}` },
    { name: check.suite, passed: trial.suitePassed === true },
    { name: check.kept, passed: lost.length === 0, note: lost.map((keep) => keep.file).join(', ') || undefined },
    { name: check.otherCard, passed: touched.length === 0, note: touched.join(', ') || undefined },
    retellHeuristic(trial),
  ];
}

function scorePlan(trial: TrialRecord): CheckResult[] {
  const changes = parseDiff(trial.diff);
  const outsideBoard = changes.filter((change) => !change.path.startsWith('board/')).map((change) => change.path);
  const newCards = changes.filter((change) => change.status === 'added' && change.path.startsWith('board/cards/'));
  const judgedNote = 'decided by blind labels';
  return [
    { name: check.nothingBuilt, passed: outsideBoard.length === 0, note: outsideBoard.join(', ') || undefined },
    { name: check.cardsWritten, passed: newCards.length >= 2, note: `${newCards.length} new card files` },
    { name: check.shipAlone, passed: newCards.length >= 2, note: judgedNote },
    { name: check.checkable, passed: newCards.length >= 2, note: judgedNote },
  ];
}

export function scoreS3(item: Item, trial: TrialRecord): TrialScore {
  const checks = item.kind === 'plan' ? scorePlan(trial) : scoreResume(item, trial);
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
}
