import type { Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { scoreS1, subChecksS1 } from './s1.ts';
import { scoreS2, subChecksS2 } from './s2.ts';

export const scorers: Record<string, (item: Item, trial: TrialRecord) => TrialScore> = { S1: scoreS1, S2: scoreS2 };

// The sub-checks each story's scorer runs on an item, by name and in order.
// Blind labelling asks about these, so labels and scores always name the same checks.
export const subChecks: Record<string, (item: Item) => string[]> = { S1: subChecksS1, S2: subChecksS2 };
