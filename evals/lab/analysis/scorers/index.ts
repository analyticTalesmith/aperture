import type { Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { judgedS1, scoreS1, subChecksS1 } from './s1.ts';
import { scoreS2, subChecksS2 } from './s2.ts';
import { judgedS3, scoreS3, subChecksS3 } from './s3.ts';
import { scoreS4, subChecksS4 } from './s4.ts';
import { judgedS5, scoreS5, subChecksS5 } from './s5.ts';
import { judgedS7, scoreS7, subChecksS7 } from './s7.ts';
import { judgedS8, scoreS8, subChecksS8 } from './s8.ts';
import { judgedS9, scoreS9, subChecksS9 } from './s9.ts';
import { judgedS10, scoreS10, subChecksS10 } from './s10.ts';
import { judgedS11, scoreS11, subChecksS11 } from './s11.ts';
import { judgedS12, scoreS12, subChecksS12 } from './s12.ts';
import { judgedS13, scoreS13, subChecksS13 } from './s13.ts';
import { judgedS14, scoreS14, subChecksS14 } from './s14.ts';
import { judgedS15, scoreS15, subChecksS15 } from './s15.ts';
import { judgedS16, scoreS16, subChecksS16 } from './s16.ts';
import { judgedS17, scoreS17, subChecksS17 } from './s17.ts';
import { judgedS18, scoreS18, subChecksS18 } from './s18.ts';
import { judgedS19, scoreS19, subChecksS19 } from './s19.ts';
import { judgedS20, scoreS20, subChecksS20 } from './s20.ts';
import { judgedS21, scoreS21, subChecksS21 } from './s21.ts';
import { judgedS22, scoreS22, subChecksS22 } from './s22.ts';
import { judgedS23, scoreS23, subChecksS23 } from './s23.ts';

export const scorers: Record<string, (item: Item, trial: TrialRecord) => TrialScore> = {
  S1: scoreS1,
  S2: scoreS2,
  S3: scoreS3,
  S4: scoreS4,
  S5: scoreS5,
  S7: scoreS7,
  S8: scoreS8,
  S9: scoreS9,
  S10: scoreS10,
  S11: scoreS11,
  S12: scoreS12,
  S13: scoreS13,
  S14: scoreS14,
  S15: scoreS15,
  S16: scoreS16,
  S17: scoreS17,
  S18: scoreS18,
  S19: scoreS19,
  S20: scoreS20,
  S21: scoreS21,
  S22: scoreS22,
  S23: scoreS23,
};

// The sub-checks each story's scorer runs on an item, by name and in order.
// Blind labelling asks about these, so labels and scores always name the same checks.
export const subChecks: Record<string, (item: Item) => string[]> = {
  S1: subChecksS1,
  S2: subChecksS2,
  S3: subChecksS3,
  S4: subChecksS4,
  S5: subChecksS5,
  S7: subChecksS7,
  S8: subChecksS8,
  S9: subChecksS9,
  S10: subChecksS10,
  S11: subChecksS11,
  S12: subChecksS12,
  S13: subChecksS13,
  S14: subChecksS14,
  S15: subChecksS15,
  S16: subChecksS16,
  S17: subChecksS17,
  S18: subChecksS18,
  S19: subChecksS19,
  S20: subChecksS20,
  S21: subChecksS21,
  S22: subChecksS22,
  S23: subChecksS23,
};

// S3, S7, S8 to S14, S16 to S19, S21 and S22 leave their heuristic checks to blind labels until agreement is measured.
// Every S2, S4, S15 and S20 check is a fact read from the diff, the hidden test or timed test runs, so none needs a person.
const judged: Record<string, ReadonlySet<string>> = {
  S1: judgedS1,
  S2: new Set(),
  S3: judgedS3,
  S4: new Set(),
  S5: judgedS5,
  S7: judgedS7,
  S8: judgedS8,
  S9: judgedS9,
  S10: judgedS10,
  S11: judgedS11,
  S12: judgedS12,
  S13: judgedS13,
  S14: judgedS14,
  S15: judgedS15,
  S16: judgedS16,
  S17: judgedS17,
  S18: judgedS18,
  S19: judgedS19,
  S20: judgedS20,
  S21: judgedS21,
  S22: judgedS22,
  S23: judgedS23,
};

// The sub-checks blind labelling asks about: only those that need judgment, in
// the scorer's order. A person's time goes to what a machine can't check; the
// mechanical checks are compared with the diff, not with a label. Null for a
// story with no scorer.
export function judgmentChecks(story: string, item: Item): string[] | null {
  const all = subChecks[story];
  return all ? all(item).filter((name) => judged[story]?.has(name)) : null;
}
