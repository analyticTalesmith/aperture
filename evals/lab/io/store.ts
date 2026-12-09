// Reads stories and recorded cases, and writes trial records. Raw records go
// under evals/results, which git ignores: transcripts can hold machine details.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { RecordedCase } from '../analysis/recorded.ts';
import type { Builtins, Story, TrialRecord } from '../core/types.ts';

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
    if (item.overlay && !existsSync(join(dir, item.overlay)))
      problems.push(`${story.story}/${item.id}: overlay ${item.overlay} is missing`);
  }
  return problems;
}

export function writeTrial(runDir: string, record: TrialRecord, transcript: string, debugLog: string): string {
  const dir = join(runDir, `${record.story}-${record.item}-${record.arm}-r${record.repeat}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'transcript.jsonl'), transcript);
  writeFileSync(join(dir, 'diff.patch'), record.diff);
  writeFileSync(join(dir, 'debug.log'), debugLog);
  const { diff: _diff, ...meta } = record;
  writeFileSync(join(dir, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
  return dir;
}
