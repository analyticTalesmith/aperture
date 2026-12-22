// Why this test exists: a paired comparison is only valid when each trial meets
// its twin on the same item and repeat, and repeats stay together under their item
// (decision 0014); a wrong pairing would compare different prompts and report
// a difference that is really item difficulty.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Outcome, pairOutcomes } from './compare.ts';

const o = (item: string, repeat: number, passed: boolean, group = 'S1 ambiguous'): Outcome => ({
  story: 'S1',
  item,
  repeat,
  group,
  passed,
});

test('trials pair by story, item and repeat, grouped by item, and strays are counted', () => {
  const a = [o('x', 1, false), o('x', 2, false), o('w', 1, true), o('y', 1, true, 'S1 clear'), o('z', 1, true)];
  const b = [o('x', 2, true), o('x', 1, true), o('w', 1, false), o('y', 1, true, 'S1 clear')];
  assert.deepEqual(pairOutcomes(a, b), {
    groups: [
      {
        group: 'S1 ambiguous',
        items: [
          { item: 'S1/w', pairs: [{ a: true, b: false }] },
          {
            item: 'S1/x',
            pairs: [
              { a: false, b: true },
              { a: false, b: true },
            ],
          },
        ],
      },
      { group: 'S1 clear', items: [{ item: 'S1/y', pairs: [{ a: true, b: true }] }] },
    ],
    unmatched: 1,
  });
});
