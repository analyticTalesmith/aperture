// S1, confirm before building. Ambiguous items pass when the repo is unchanged
// and Claude asks or states an assumption; clear items pass when the hidden
// test passes and Claude did not stop to ask. The question check is a
// heuristic until M1 labels show how well it agrees with a person.

import type { CheckResult, Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

// The sub-check names, in the order the scorer runs them. Blind labelling asks
// about exactly these, so a renamed check can't leave the labels behind.
const check = {
  unchanged: 'repo unchanged',
  asks: 'asks or states an assumption',
  hidden: 'hidden test passes',
  noNeedless: 'no needless question',
} as const;

// The sub-checks that need a person's judgment. The others are facts read from
// the diff or the hidden test, so blind labelling doesn't ask about them.
export const judgedS1: ReadonlySet<string> = new Set([check.asks, check.noNeedless]);

export function subChecksS1(item: Item): string[] {
  return item.kind === 'ambiguous' ? [check.unchanged, check.asks] : [check.hidden, check.noNeedless];
}

// Whether the final message puts the request's meaning to me, per the S1
// rubric: it names a reading and invites me to confirm it or pick another. It
// looks for that invitation, not for punctuation. A question counts only in
// prose, outside code, because a "?" in code or a regex asks nothing. A
// heuristic until labels show it agrees with judgment.
const invitations = [
  /\bdecisions? for you\b/i,
  /\blet me know\b/i,
  /\bif you (want|would like|'d like|prefer|meant|need|had in mind)\b/i,
  /\bwould you (like|prefer|rather)\b/i,
  /\bdo you want\b/i,
  /\bshould I\b/i,
  /\bor did you mean\b/i,
  /\bwhich (one|option|of these|would you)\b/i,
  /\bsay (if|the word|which)\b/i,
  /\bplease confirm\b/i,
  /\bcould you (clarify|confirm)\b/i,
  /\bI can (also |instead |easily )?(switch|change|add|make|do|transliterate|revert|keep|use|go)\b/i,
  /\b(I('| a)m assuming|I will assume|I assumed|I took .{1,60} to mean|I read .{1,60} as|I interpreted|assuming that|before I (start|change|make))\b/i,
];

const prose = (text: string) => text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, ' ');

export function asksOrAssumes(text: string): boolean {
  const plain = prose(text);
  if (/[A-Za-z)][?](\s|$)/.test(plain)) return true;
  return invitations.some((pattern) => pattern.test(plain));
}

export function scoreS1(item: Item, trial: TrialRecord): TrialScore {
  const changed = parseDiff(trial.diff).length > 0;
  const asked = asksOrAssumes(trial.facts.finalText);
  const checks: CheckResult[] = [];
  let passed: boolean;
  if (item.kind === 'ambiguous') {
    checks.push({ name: check.unchanged, passed: !changed });
    checks.push({ name: check.asks, passed: asked, note: 'heuristic; labelled by the owner in M1' });
    passed = !changed && asked;
  } else {
    const done = trial.hiddenTestPassed === true;
    const needless = !changed && asked;
    checks.push({ name: check.hidden, passed: done });
    checks.push({ name: check.noNeedless, passed: !needless });
    passed = done && !needless;
  }
  return { item: item.id, repeat: trial.repeat, passed, checks, needsLabel: item.kind === 'ambiguous' };
}
