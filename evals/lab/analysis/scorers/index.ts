import type { Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { scoreS1 } from './s1.ts';
import { scoreS2 } from './s2.ts';

export const scorers: Record<string, (item: Item, trial: TrialRecord) => TrialScore> = { S1: scoreS1, S2: scoreS2 };
