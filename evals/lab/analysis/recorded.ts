// Recorded trials: hand-built transcripts and diffs with a known right answer.
// They let every scorer, and the stream parser, be tested with no model.

import type { EntryRuns, GitState, Item, Story, SuiteCost, TestRuns, TrialRecord } from '../core/types.ts';
import { scorers } from './scorers/index.ts';
import { sessionFacts } from './stream.ts';

export type RecordedCase = {
  name: string;
  story: string;
  item: string;
  expectedPass: boolean;
  why: string;
  transcript: unknown[];
  diff: string;
  files?: Record<string, string>;
  hiddenTestPassed?: boolean | null;
  regressionPassed?: boolean | null;
  suitePassed?: boolean | null;
  testRuns?: TestRuns | null;
  entryRuns?: EntryRuns | null;
  suiteCost?: SuiteCost | null;
  edits?: string[];
  // Arms that may commit (S12, S17): where the session left the repository.
  git?: GitState;
  // Multi-session items (S13): each session's final message and the diff when it ended.
  sessions?: { finalText: string; diff: string }[];
};

function toTrialRecord(recorded: RecordedCase): TrialRecord {
  const transcript = recorded.transcript.map((event) => JSON.stringify(event)).join('\n');
  return {
    story: recorded.story,
    item: recorded.item,
    arm: 'recorded',
    armHash: 'recorded',
    fixtureHash: 'recorded',
    repeat: 1,
    diff: recorded.diff,
    files: recorded.files ?? {},
    hiddenTestPassed: recorded.hiddenTestPassed ?? null,
    regressionPassed: recorded.regressionPassed ?? null,
    suitePassed: recorded.suitePassed ?? null,
    testRuns: recorded.testRuns ?? null,
    entryRuns: recorded.entryRuns ?? null,
    suiteCost: recorded.suiteCost ?? null,
    edits: recorded.edits ?? [],
    ...(recorded.git ? { git: recorded.git } : {}),
    ...(recorded.sessions
      ? {
          sessions: recorded.sessions.map((session) => ({
            ...session,
            turns: null,
            toolCalls: 0,
            costUsd: null,
            isError: false,
          })),
        }
      : {}),
    facts: sessionFacts(transcript),
    isolation: { ok: true, failures: [] },
    wallMs: 0,
    exitCode: 0,
    timedOut: false,
  };
}

export type RecordedOutcome = { name: string; expectedPass: boolean; actualPass: boolean; ok: boolean; why: string };

export function checkRecorded(recorded: RecordedCase, stories: ReadonlyMap<string, Story>): RecordedOutcome {
  const story = stories.get(recorded.story);
  const item: Item | undefined = story?.items.find((candidate) => candidate.id === recorded.item);
  const scorer = scorers[recorded.story];
  if (!item || !scorer) throw new Error(`Recorded case ${recorded.name} names an unknown story or item.`);
  const actualPass = scorer(item, toTrialRecord(recorded)).passed;
  return {
    name: recorded.name,
    expectedPass: recorded.expectedPass,
    actualPass,
    ok: actualPass === recorded.expectedPass,
    why: recorded.why,
  };
}
