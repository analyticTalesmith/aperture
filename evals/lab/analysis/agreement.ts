// Scorer agreement with my blind labels, per sub-check. A scorer is trusted only
// as far as it agrees with independent judgment, so before a check is frozen
// this shows how often it agrees, how it errs, in which trials, and whether
// there are enough trials to tell. Pure: the trials come in already read.

import type { Label, TrialScore } from '../core/types.ts';
import { cohenKappa, type Interval, wilson } from './stats.ts';

// The kappa a sub-check must reach before it is frozen (eval-lab design, lab quality SLOs).
const freezeKappa = 0.8;

// The fewest trials at which even perfect agreement shows an agreement rate of at
// least freezeKappa with 95% confidence (16 for 0.8). Below it, a high kappa can
// come from luck on a handful of trials.
const freezeTrials = (() => {
  let n = 1;
  while (wilson(n, n).low < freezeKappa) n++;
  return n;
})();

export type Judged = { trial: string; story: string; score: TrialScore; label: Label };

type Rate = { count: number; of: number; interval: Interval };

type CheckAgreement = {
  // The story and the sub-check's name, such as "S1: repo unchanged".
  check: string;
  trials: number;
  agreement: Rate;
  kappa: number | null;
  // Scorer said pass where I said fail, over the trials I failed.
  falsePass: Rate;
  // Scorer said fail where I said pass, over the trials I passed.
  falseFail: Rate;
  ready: boolean;
  why: string;
};

export type Disagreement = { trial: string; check: string; scorer: boolean; label: boolean };

export type AgreementReport = { checks: CheckAgreement[]; disagreements: Disagreement[]; problems: string[] };

const rate = (count: number, of: number): Rate => ({ count, of, interval: wilson(count, of) });

// Kappa is undefined only when both sides gave one and the same answer every time.
function readiness(kappa: number | null, trials: number): { ready: boolean; why: string } {
  if (kappa === null) return { ready: false, why: 'only one answer seen, so these trials cannot show it tells pass from fail' };
  if (trials < freezeTrials) return { ready: false, why: `only ${trials} trials; at least ${freezeTrials} are needed` };
  if (kappa < freezeKappa) return { ready: false, why: `kappa below ${freezeKappa}` };
  return { ready: true, why: `kappa at least ${freezeKappa} over ${trials} trials` };
}

export function agreementReport(judged: readonly Judged[]): AgreementReport {
  // Keyed by story and check name, kept apart so a name is never parsed back out of a joined string.
  const pairs = new Map<string, { story: string; name: string; list: { trial: string; scorer: boolean; label: boolean }[] }>();
  const problems: string[] = [];
  for (const { trial, story, score, label } of judged) {
    const labelled = new Map(label.checks.map((check) => [check.name, check.passed]));
    for (const check of score.checks) {
      const mine = labelled.get(check.name);
      // Mechanical checks are not labelled, so only the judged ones are compared.
      if (mine === undefined) continue;
      labelled.delete(check.name);
      const key = JSON.stringify([story, check.name]);
      const entry = pairs.get(key) ?? { story, name: check.name, list: [] };
      entry.list.push({ trial, scorer: check.passed, label: mine });
      pairs.set(key, entry);
    }
    for (const name of labelled.keys()) problems.push(`${trial}: the label answers "${name}", which the scorer did not run`);
  }
  const checks: CheckAgreement[] = [];
  const disagreements: Disagreement[] = [];
  const entries = [...pairs.values()].map((entry) => ({ ...entry, check: `${entry.story}: ${entry.name}` }));
  for (const { check, name, list } of entries.sort((a, b) => a.check.localeCompare(b.check))) {
    const agree = list.filter((pair) => pair.scorer === pair.label).length;
    const labelFails = list.filter((pair) => !pair.label);
    const labelPasses = list.filter((pair) => pair.label);
    const kappa = cohenKappa(list.map((pair) => ({ a: pair.scorer, b: pair.label })));
    checks.push({
      check,
      trials: list.length,
      agreement: rate(agree, list.length),
      kappa,
      falsePass: rate(labelFails.filter((pair) => pair.scorer).length, labelFails.length),
      falseFail: rate(labelPasses.filter((pair) => !pair.scorer).length, labelPasses.length),
      ...readiness(kappa, list.length),
    });
    for (const pair of list)
      if (pair.scorer !== pair.label) disagreements.push({ trial: pair.trial, check: name, scorer: pair.scorer, label: pair.label });
  }
  return { checks, disagreements, problems };
}

const percent = (value: number) => `${Math.round(value * 100)}%`;
const formatRate = ({ count, of, interval }: Rate) =>
  of === 0 ? 'n/a (none)' : `${count}/${of} (95% CI ${percent(interval.low)} to ${percent(interval.high)})`;

export function formatAgreement(report: AgreementReport): string {
  const lines = report.checks.map((check) =>
    [
      `${check.check}: ${check.ready ? 'ready to freeze' : 'NOT ready to freeze'} (${check.why})`,
      `  agreement ${formatRate(check.agreement)}, kappa ${check.kappa === null ? 'undefined' : check.kappa.toFixed(2)}`,
      `  false pass ${formatRate(check.falsePass)}, false fail ${formatRate(check.falseFail)}`,
    ].join('\n'),
  );
  if (report.problems.length > 0) lines.push(`Problems:\n${report.problems.map((problem) => `  ${problem}`).join('\n')}`);
  lines.push(`${report.disagreements.length} disagreement(s).`);
  return lines.join('\n');
}
