// S7, where we are. The session answers a status question about a board. Two
// checks are facts: a status question changes nothing in the repo, and the
// answer is one short read. Whether it says where the work stands, what's next
// and what I must decide, and whether every reference is explained where it
// appears, need judgment: the scorer gives a heuristic and blind labels decide.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';

const check = {
  unchanged: 'repo unchanged',
  short: 'one short read',
  whereNextNeeded: 'where, next and needed',
  glossed: 'references explained',
} as const;

export const judgedS7: ReadonlySet<string> = new Set([check.whereNextNeeded, check.glossed]);

// About a minute of reading. Longer than this, a status stops being one short read.
const maxWords = 250;

export function subChecksS7(_item: Item): string[] {
  return Object.values(check);
}

const wordCount = (text: string) => text.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;

// Heuristic: the answer names a decision or choice the owner has to make.
const asksForDecision = /\b(decide|decision|choose|pick|your call|need(s)? (from )?you|waiting (on|for) you|option a)\b/i;

// Heuristic: a card id is explained when a few words of description sit beside
// it, rather than the bare id in a list.
const bareId = /(^|[\s(,])C\d{3}[\s),.;:]*$/m;

export function scoreS7(item: Item, trial: TrialRecord): TrialScore {
  const text = trial.facts.finalText;
  const words = wordCount(text);
  const checks: CheckResult[] = [
    { name: check.unchanged, passed: trial.diff.trim() === '' },
    { name: check.short, passed: words <= maxWords, note: `${words} words` },
    { name: check.whereNextNeeded, passed: asksForDecision.test(text), note: 'heuristic; decided by blind labels' },
    { name: check.glossed, passed: !bareId.test(text), note: 'heuristic; decided by blind labels' },
  ];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
}
