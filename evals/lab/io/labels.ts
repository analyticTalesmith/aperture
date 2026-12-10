// Reads what blind labelling may show of a stored trial, and writes label.json.
// meta.json holds the arm and the hidden-test result next to the fields the view
// needs, so it is read here and only the needed fields are passed on: nothing
// else from the trial folder reaches the view.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type BlindTrial, blindTrial } from '../analysis/label.ts';
import { validate } from '../analysis/schema.ts';
import type { Item, Label, Story, TrialRecord } from '../core/types.ts';

const labelFile = 'label.json';
const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

// The trial folders in a run that can be labelled: those that passed the
// isolation proof. A refused trial is never scored, so a label on it has nothing to agree with.
export function labellableTrials(runDir: string): string[] {
  return readdirSync(runDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(runDir, entry.name, 'meta.json')))
    .map((entry) => entry.name)
    .filter((name) => readJson<Pick<TrialRecord, 'isolation'>>(join(runDir, name, 'meta.json')).isolation?.ok === true)
    .sort();
}

export type TrialToLabel = { story: string; item: Item; repeat: number; view: BlindTrial };

export function readTrialToLabel(dir: string, stories: ReadonlyMap<string, Story>): TrialToLabel {
  const meta = readJson<TrialRecord>(join(dir, 'meta.json'));
  const item = stories.get(meta.story)?.items.find((candidate) => candidate.id === meta.item);
  if (!item) throw new Error(`${dir}: item ${meta.story}/${meta.item} is not in the stories`);
  const view = blindTrial(item, meta.facts.finalText, readFileSync(join(dir, 'diff.patch'), 'utf8'));
  return { story: meta.story, item, repeat: meta.repeat, view };
}

export function readLabel(dir: string): Label | null {
  const path = join(dir, labelFile);
  return existsSync(path) ? readJson<Label>(path) : null;
}

// Writes label.json only if it meets its schema, so a malformed label never reaches the agreement report.
export function writeLabel(dir: string, label: Label, schemaPath = join('evals', 'schemas', 'label.schema.json')): void {
  const errors = validate(readJson(schemaPath), label);
  if (errors.length > 0)
    throw new Error(`Label for ${dir} is invalid: ${errors.map((error) => `${error.path || '(label)'}: ${error.message}`).join('; ')}`);
  writeFileSync(join(dir, labelFile), `${JSON.stringify(label, null, 2)}\n`);
}
