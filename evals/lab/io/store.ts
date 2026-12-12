// Reads stories and recorded cases, and writes trial records. Raw records go
// under evals/results, which git ignores: transcripts can hold machine details.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { RecordedCase } from '../analysis/recorded.ts';
import type { Arm, ArmManifest, Builtins, Story, TrialRecord, TrialScore } from '../core/types.ts';

export const paths = {
  stories: join('evals', 'stories'),
  fixtures: join('evals', 'fixtures'),
  recorded: join('evals', 'recorded'),
  results: join('evals', 'results'),
};

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

export function loadStories(dir = paths.stories): Map<string, Story> {
  const stories = new Map<string, Story>();
  for (const name of readdirSync(dir)
    .filter((file) => file.endsWith('.items.json'))
    .sort()) {
    const story = readJson<Story>(join(dir, name));
    stories.set(story.story, story);
  }
  return stories;
}

// Plain Claude Code's own plugins and skills, per version, reviewed by hand.
export function loadBuiltins(path = join('evals', 'builtins.json')): Record<string, Builtins> {
  return existsSync(path) ? readJson<Record<string, Builtins>>(path) : {};
}

// The arms under test (decision 0011), each pinning its model and Claude Code version.
export function loadArms(path = join('evals', 'arms.json')): Map<string, Arm> {
  return new Map(readJson<Arm[]>(path).map((arm) => [arm.id, arm]));
}

export function loadRecorded(dir = paths.recorded): RecordedCase[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .flatMap((file) => readJson<RecordedCase[]>(join(dir, file)));
}

export function checkStoryFiles(story: Story, dir = paths.stories, fixtures = paths.fixtures): string[] {
  const problems: string[] = [];
  if (!existsSync(join(fixtures, story.fixture))) problems.push(`${story.story}: fixture ${story.fixture} is missing`);
  for (const item of story.items) {
    if (item.hidden && !existsSync(join(dir, item.hidden)))
      problems.push(`${story.story}/${item.id}: hidden test ${item.hidden} is missing`);
    if (item.regression && !existsSync(join(dir, item.regression)))
      problems.push(`${story.story}/${item.id}: regression test ${item.regression} is missing`);
    for (const folder of [item.reference, ...Object.values(item.mutants ?? {})])
      if (folder && !existsSync(join(dir, folder))) problems.push(`${story.story}/${item.id}: folder ${folder} is missing`);
    if (item.overlay && !existsSync(join(dir, item.overlay)))
      problems.push(`${story.story}/${item.id}: overlay ${item.overlay} is missing`);
    if (item.change && !existsSync(join(dir, item.change))) problems.push(`${story.story}/${item.id}: change ${item.change} is missing`);
    if (item.branch && !existsSync(join(dir, item.branch.commit)))
      problems.push(`${story.story}/${item.id}: branch folder ${item.branch.commit} is missing`);
  }
  return problems;
}

// Writes one JSON file into a trial's folder, such as its score or its trace.
export function writeTrialFile(dir: string, name: string, value: unknown): void {
  writeFileSync(join(dir, name), `${JSON.stringify(value, null, 2)}\n`);
}

// Reads back what the trace needs from a stored trial: its transcript, record and score if scored.
export function readTrial(dir: string): { transcript: string; meta: Omit<TrialRecord, 'diff'>; score: TrialScore | null } {
  const scorePath = join(dir, 'score.json');
  return {
    transcript: readFileSync(join(dir, 'transcript.jsonl'), 'utf8'),
    meta: readJson<Omit<TrialRecord, 'diff'>>(join(dir, 'meta.json')),
    score: existsSync(scorePath) ? readJson<TrialScore>(scorePath) : null,
  };
}

export function writeTrial(runDir: string, record: TrialRecord, transcript: string, debugLog: string, manifest: ArmManifest): string {
  const dir = join(runDir, `${record.story}-${record.item}-${record.arm}-r${record.repeat}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'transcript.jsonl'), transcript);
  writeFileSync(join(dir, 'diff.patch'), record.diff);
  writeFileSync(join(dir, 'debug.log'), debugLog);
  writeFileSync(join(dir, 'arm.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  const { diff: _diff, ...meta } = record;
  writeFileSync(join(dir, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
  return dir;
}
