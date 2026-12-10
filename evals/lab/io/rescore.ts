// Re-scores a stored run with the current scorers, spending no sessions. When a
// scorer is fixed after a disagreement, every stored trial is judged again, so
// old and new verdicts are never pooled. The previous score is kept beside the
// new one as score.previous.json, so the change can be audited.

import { existsSync, readdirSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { scorers } from '../analysis/scorers/index.ts';
import { transcriptToTrace } from '../analysis/trace.ts';
import type { Story, TrialRecord, TrialScore } from '../core/types.ts';
import { readTrial, writeTrialFile } from './store.ts';

export type Rescored = { trial: string; group: string; before: TrialScore | null; after: TrialScore };

export function rescoreRun(runDir: string, stories: ReadonlyMap<string, Story>): Rescored[] {
  const rescored: Rescored[] = [];
  const trials = readdirSync(runDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(runDir, entry.name, 'meta.json')))
    .map((entry) => entry.name)
    .sort();
  for (const trial of trials) {
    const dir = join(runDir, trial);
    const { transcript, meta, score: before } = readTrial(dir);
    // A trial that failed isolation is never scored (decision 0010).
    if (!meta.isolation.ok) continue;
    const story = stories.get(meta.story);
    const item = story?.items.find((candidate) => candidate.id === meta.item);
    const scorer = scorers[meta.story];
    if (!item || !scorer) throw new Error(`${dir}: no item or scorer for ${meta.story}/${meta.item}`);
    const record: TrialRecord = { ...meta, diff: readFileSync(join(dir, 'diff.patch'), 'utf8') };
    const after = scorer(item, record);
    if (before) renameSync(join(dir, 'score.json'), join(dir, 'score.previous.json'));
    writeTrialFile(dir, 'score.json', after);
    writeTrialFile(dir, 'trace.json', transcriptToTrace(transcript, { ...meta, score: after }));
    rescored.push({ trial, group: `${meta.story} ${item.kind}`, before, after });
  }
  return rescored;
}
