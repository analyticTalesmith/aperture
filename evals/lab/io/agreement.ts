// Reads a run's scores and blind labels for the agreement report, and reads and
// writes disagreement.json (card C005).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Judged } from '../analysis/agreement.ts';
import { validate } from '../analysis/schema.ts';
import type { ClassifiedDisagreements, TrialRecord, TrialScore } from '../core/types.ts';
import { labellableTrials, readLabel } from './labels.ts';

const disagreementFile = 'disagreement.json';
const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

// Every trial that passed isolation, split into those with a score and a label,
// and those still waiting for a label.
export function readJudged(runDir: string): { judged: Judged[]; unlabelled: string[] } {
  const judged: Judged[] = [];
  const unlabelled: string[] = [];
  for (const trial of labellableTrials(runDir)) {
    const dir = join(runDir, trial);
    const label = readLabel(dir);
    if (!label) {
      unlabelled.push(trial);
      continue;
    }
    const scorePath = join(dir, 'score.json');
    if (!existsSync(scorePath)) throw new Error(`${dir}: passed isolation but has no score.json`);
    const { story } = readJson<Pick<TrialRecord, 'story'>>(join(dir, 'meta.json'));
    judged.push({ trial, story, score: readJson<TrialScore>(scorePath), label });
  }
  return { judged, unlabelled };
}

export function readDisagreements(dir: string): ClassifiedDisagreements | null {
  const path = join(dir, disagreementFile);
  return existsSync(path) ? readJson<ClassifiedDisagreements>(path) : null;
}

// Writes disagreement.json only if it meets its schema.
export function writeDisagreements(
  dir: string,
  record: ClassifiedDisagreements,
  schemaPath = join('evals', 'schemas', 'disagreement.schema.json'),
): void {
  const errors = validate(readJson(schemaPath), record);
  if (errors.length > 0)
    throw new Error(
      `Disagreements for ${dir} are invalid: ${errors.map((error) => `${error.path || '(record)'}: ${error.message}`).join('; ')}`,
    );
  writeFileSync(join(dir, disagreementFile), `${JSON.stringify(record, null, 2)}\n`);
}
