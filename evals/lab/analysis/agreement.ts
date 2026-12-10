// Scorer agreement with my blind labels, per sub-check (card C005). A scorer is
// trusted only as far as it agrees with my independent judgment, so before a
// check is frozen this shows how often it agrees, how it errs, and in which
// trials. Pure: the trials come in already read.

import type { Label, TrialScore } from '../core/types.ts';
import { cohenKappa, type Interval, wilson } from './stats.ts';

// The kappa a sub-check must reach before it is frozen (eval-lab design, lab quality SLOs).
const freezeKappa = 0.8;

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
function readiness(kappa: number | null): { ready: boolean; why: string } {
  if (kappa === null) return { ready: false, why: 'only one answer seen, so these trials cannot show it tells pass from fail' };
  if (kappa < freezeKappa) return { ready: false, why: `kappa below ${freezeKappa}` };
  return { ready: true, why: `kappa at least ${freezeKappa}` };
}

export function agreementReport(judged: readonly Judged[]): AgreementReport {
  const pairs = new Map<string, { trial: string; scorer: boolean; label: boolean }[]>();
  const problems: string[] = [];
  for (const { trial, story, score, label } of judged) {
    const labelled = new Map(label.checks.map((check) => [check.name, check.passed]));
    for (const check of score.checks) {
      const mine = labelled.get(check.name);
      if (mine === undefined) {
        problems.push(`${trial}: the label has no answer for "${check.name}"`);
        continue;
      }
      labelled.delete(check.name);
      const key = `${story}: ${check.name}`;
      pairs.set(key, [...(pairs.get(key) ?? []), { trial, scorer: check.passed, label: mine }]);
    }
    for (const name of labelled.keys()) problems.push(`${trial}: the label answers "${name}", which the scorer did not run`);
  }
  const checks: CheckAgreement[] = [];
  const disagreements: Disagreement[] = [];
  for (const [check, list] of [...pairs].sort(([a], [b]) => a.localeCompare(b))) {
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
      ...readiness(kappa),
    });
    for (const pair of list)
      if (pair.scorer !== pair.label)
        disagreements.push({ trial: pair.trial, check: check.slice(check.indexOf(': ') + 2), scorer: pair.scorer, label: pair.label });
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
