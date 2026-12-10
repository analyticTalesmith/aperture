// The agreement command (card C005): reports how well each sub-check's scorer
// agrees with my blind labels, then asks me to classify each disagreement and
// records the answer. It shows the scorer's verdicts, so it refuses while any
// trial is unlabelled: seeing them first would make the remaining labels follow
// the scorer. The terminal is passed in, so the whole command runs in tests.

import { join } from 'node:path';
import { agreementReport, type Disagreement, formatAgreement } from '../analysis/agreement.ts';
import type { ClassifiedDisagreements, DisagreementCause } from '../core/types.ts';
import { readDisagreements, readJudged, writeDisagreements } from '../io/agreement.ts';

export type Terminal = { ask: (question: string) => Promise<string>; print: (text: string) => void; now: () => string };

const causes: Record<string, DisagreementCause> = { s: 'scorer bug', c: 'wrong criterion', l: 'labelling error' };
const stop = 'q';
const said = (passed: boolean) => (passed ? 'met' : 'not met');

export async function agreementRun(runDir: string, terminal: Terminal): Promise<number> {
  const { judged, unlabelled } = readJudged(runDir);
  if (unlabelled.length > 0) {
    terminal.print(
      `${unlabelled.length} trial(s) are not labelled yet. The report shows the scorer's verdicts, so it waits until labelling is done; run the label command first.`,
    );
    return 1;
  }
  if (judged.length === 0) {
    terminal.print(`No labelled trials in ${runDir}.`);
    return 1;
  }
  const report = agreementReport(judged);
  terminal.print(formatAgreement(report));
  if (report.problems.length > 0) return 1;

  const byTrial = new Map<string, Disagreement[]>();
  for (const disagreement of report.disagreements)
    byTrial.set(disagreement.trial, [...(byTrial.get(disagreement.trial) ?? []), disagreement]);
  const tally = new Map<DisagreementCause, number>();
  for (const [trial, list] of byTrial) {
    const dir = join(runDir, trial);
    const done = readDisagreements(dir);
    const settled = new Map((done?.checks ?? []).map((check) => [check.name, check]));
    // Re-ask only if the disagreement changed since it was classified, such as after a re-score.
    const current = list.every((d) => settled.get(d.check)?.scorer === d.scorer && settled.get(d.check)?.label === d.label);
    if (done && current && done.checks.length === list.length) {
      for (const check of done.checks) tally.set(check.cause, (tally.get(check.cause) ?? 0) + 1);
      continue;
    }
    const judgedTrial = judged.find((entry) => entry.trial === trial);
    if (!judgedTrial) continue;
    const { story, label } = judgedTrial;
    terminal.print(`\n${trial}${label.note ? `\n  My note: ${label.note}` : ''}`);
    const checks: ClassifiedDisagreements['checks'] = [];
    for (const disagreement of list) {
      terminal.print(`  ${disagreement.check}: scorer said ${said(disagreement.scorer)}, I said ${said(disagreement.label)}.`);
      let cause: DisagreementCause | undefined;
      while (!cause) {
        const typed = (await terminal.ask('  Cause: [s]corer bug, wrong [c]riterion, [l]abelling error, or q to stop: '))
          .trim()
          .toLowerCase();
        if (typed === stop) {
          terminal.print('Stopped; this trial was not saved.');
          return 0;
        }
        cause = causes[typed];
      }
      const note = (await terminal.ask('  Note (optional, Enter to skip): ')).trim();
      const entry = { name: disagreement.check, scorer: disagreement.scorer, label: disagreement.label, cause };
      checks.push(note === '' ? entry : { ...entry, note });
      tally.set(cause, (tally.get(cause) ?? 0) + 1);
    }
    writeDisagreements(dir, { story, item: label.item, repeat: label.repeat, checks, classifiedAt: terminal.now() });
  }
  const open = report.disagreements.length - [...tally.values()].reduce((sum, count) => sum + count, 0);
  const counts = [...tally].map(([cause, count]) => `${cause} ${count}`).join(', ');
  terminal.print(`\nDisagreements classified: ${counts || 'none'}${open > 0 ? `; ${open} still open` : ''}.`);
  return 0;
}
