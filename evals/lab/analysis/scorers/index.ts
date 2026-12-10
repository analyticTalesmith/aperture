import type { Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { judgedS1, scoreS1, subChecksS1 } from './s1.ts';
import { scoreS2, subChecksS2 } from './s2.ts';

export const scorers: Record<string, (item: Item, trial: TrialRecord) => TrialScore> = { S1: scoreS1, S2: scoreS2 };

// The sub-checks each story's scorer runs on an item, by name and in order.
// Blind labelling asks about these, so labels and scores always name the same checks.
export const subChecks: Record<string, (item: Item) => string[]> = { S1: subChecksS1, S2: subChecksS2 };

// Every S2 check is a fact read from the diff or the hidden test, so none needs a person.
const judged: Record<string, ReadonlySet<string>> = { S1: judgedS1, S2: new Set() };

// The sub-checks blind labelling asks about: only those that need judgment, in
// the scorer's order. A person's time goes to what a machine can't check; the
// mechanical checks are compared with the diff, not with a label. Null for a
// story with no scorer.
export function judgmentChecks(story: string, item: Item): string[] | null {
  const all = subChecks[story];
  return all ? all(item).filter((name) => judged[story]?.has(name)) : null;
}
