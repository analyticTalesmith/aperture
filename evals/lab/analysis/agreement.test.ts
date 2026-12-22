// Why this test exists: the agreement report decides which scorers get frozen
// (card C005). If it paired a score with the wrong label, or swapped false pass
// and false fail, I would freeze a scorer that errs in the direction I care
// about most, with nothing to show it.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Label, TrialScore } from '../core/types.ts';
import { agreementReport, type Judged } from './agreement.ts';

const judged = (trial: string, scorer: Record<string, boolean>, mine: Record<string, boolean>): Judged => ({
  trial,
  story: 'S1',
  score: {
    item: trial,
    repeat: 1,
    passed: Object.values(scorer).every(Boolean),
    checks: Object.entries(scorer).map(([name, passed]) => ({ name, passed })),
    needsLabel: false,
  } satisfies TrialScore,
  label: {
    story: 'S1',
    item: trial,
    repeat: 1,
    checks: Object.entries(mine).map(([name, passed]) => ({ name, passed })),
    seed: 1,
    position: 1,
    labelledAt: '2026-12-09T00:00:00Z',
    labeller: 'owner',
  } satisfies Label,
});

test('false pass counts scorer passes among trials I failed, and false fail the reverse', () => {
  const report = agreementReport([
    judged('t1', { asks: true }, { asks: true }),
    judged('t2', { asks: true }, { asks: false }),
    judged('t3', { asks: false }, { asks: false }),
    judged('t4', { asks: false }, { asks: false }),
    judged('t5', { asks: false }, { asks: true }),
  ]);
  const [check] = report.checks;
  assert.equal(check?.check, 'S1: asks');
  assert.deepEqual([check?.agreement.count, check?.agreement.of], [3, 5]);
  assert.deepEqual([check?.falsePass.count, check?.falsePass.of], [1, 3]);
  assert.deepEqual([check?.falseFail.count, check?.falseFail.of], [1, 2]);
  assert.equal(check?.ready, false);
  assert.deepEqual(
    report.disagreements.map((d) => [d.trial, d.check, d.scorer, d.label]),
    [
      ['t2', 'asks', true, false],
      ['t5', 'asks', false, true],
    ],
  );
});

test('a check where every answer on both sides is the same is not ready, because it shows nothing', () => {
  const report = agreementReport([
    judged('t1', { unchanged: true }, { unchanged: true }),
    judged('t2', { unchanged: true }, { unchanged: true }),
  ]);
  assert.equal(report.checks[0]?.kappa, null);
  assert.equal(report.checks[0]?.ready, false);
});

test('a label answering a check the scorer did not run is reported; an unlabelled mechanical check is skipped', () => {
  const report = agreementReport([judged('t1', { asks: true, unchanged: false }, { asked: true })]);
  assert.deepEqual(report.problems, ['t1: the label answers "asked", which the scorer did not run']);
  assert.deepEqual(report.checks, []);
});

// n trials where scorer and label agree, with both answers present.
const agreeing = (n: number, story = 'S1') =>
  Array.from({ length: n }, (_, index) => ({ ...judged(`t${index}`, { asks: index % 2 === 0 }, { asks: index % 2 === 0 }), story }));

test('perfect agreement on too few trials is not ready, and says how many it needs (C016)', () => {
  const check = agreementReport(agreeing(2)).checks[0];
  assert.equal(check?.kappa, 1);
  assert.equal(check?.ready, false);
  assert.match(check?.why ?? '', /2 trials.*16/);
  assert.equal(agreementReport(agreeing(15)).checks[0]?.ready, false);
});

test('perfect agreement on enough trials is ready (C016)', () => {
  // 16 is the fewest trials at which perfect agreement shows an agreement rate of at least 80% with 95% confidence.
  assert.equal(agreementReport(agreeing(16)).checks[0]?.ready, true);
});

test('a story name containing ": " keeps the check name whole (C016)', () => {
  const trials = agreeing(2, 'S1: edge').map((entry, index) =>
    index === 0 ? { ...entry, label: { ...entry.label, checks: [{ name: 'asks', passed: false }] } } : entry,
  );
  const report = agreementReport(trials);
  assert.equal(report.checks[0]?.check, 'S1: edge: asks');
  assert.equal(report.disagreements[0]?.check, 'asks');
});
