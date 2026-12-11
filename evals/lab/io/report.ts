// Reads a run's verdicts for the results report: each scored trial's score
// with its blind label applied to the judgment checks.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { withLabels } from '../analysis/report.ts';
import type { Story, TrialRecord, TrialScore } from '../core/types.ts';
import { labellableTrials, readLabel } from './labels.ts';

export type Verdict = { trial: string; story: string; item: string; repeat: number; group: string; score: TrialScore };

export function readVerdicts(runDir: string, stories: ReadonlyMap<string, Story>): Verdict[] {
  return labellableTrials(runDir).map((trial) => {
    const dir = join(runDir, trial);
    const meta = JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8')) as Pick<TrialRecord, 'story' | 'item' | 'repeat'>;
    const scorePath = join(dir, 'score.json');
    if (!existsSync(scorePath)) throw new Error(`${dir}: passed isolation but has no score.json`);
    const kind = stories.get(meta.story)?.items.find((item) => item.id === meta.item)?.kind ?? 'unknown';
    const score = JSON.parse(readFileSync(scorePath, 'utf8')) as TrialScore;
    return {
      trial,
      story: meta.story,
      item: meta.item,
      repeat: meta.repeat,
      group: `${meta.story} ${kind}`,
      score: withLabels(score, readLabel(dir)),
    };
  });
}
