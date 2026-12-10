// Why this test exists: the JSON Schemas in evals/schemas are the lab's data
// dictionary (card C002). If a record field changed meaning or type and the
// schema didn't, every later analysis would read it wrong with no error. So
// every stored record, and every record the current code writes, must validate.

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { armManifest, manifestHash } from '../analysis/manifest.ts';
import { schemaProblems, validate } from '../analysis/schema.ts';
import { scorers } from '../analysis/scorers/index.ts';
import { sessionFacts } from '../analysis/stream.ts';
import type { TrialRecord } from '../core/types.ts';
import { sessionPolicy } from './runner.ts';
import { loadArms, loadBuiltins, loadRecorded, loadStories, paths, writeTrial, writeTrialFile } from './store.ts';
import { hashFolder } from './workspace.ts';

type Schema = Record<string, unknown>;
const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
// Each file a trial folder may hold, with the schema it must meet.
const schemaFor: Record<string, Schema> = {
  'meta.json': readJson(join('evals', 'schemas', 'trial-meta.schema.json')) as Schema,
  'score.json': readJson(join('evals', 'schemas', 'score.schema.json')) as Schema,
  'arm.json': readJson(join('evals', 'schemas', 'arm-manifest.schema.json')) as Schema,
  'label.json': readJson(join('evals', 'schemas', 'label.schema.json')) as Schema,
  'disagreement.json': readJson(join('evals', 'schemas', 'disagreement.schema.json')) as Schema,
};

// Every problem in every record file under a results folder, as "file: field: message".
function problemsUnder(root: string): { files: number; problems: string[] } {
  let files = 0;
  const problems: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      const schema = schemaFor[entry.name];
      if (!entry.isFile() || !schema) continue;
      files++;
      for (const error of validate(schema, readJson(path))) problems.push(`${path}: ${error.path || '(record)'}: ${error.message}`);
    }
  };
  if (existsSync(root)) walk(root);
  return { files, problems };
}

test('each schema is a complete data dictionary: only checked keywords, and every field described with its unit', () => {
  for (const [file, schema] of Object.entries(schemaFor)) {
    assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema', file);
    assert.deepEqual(schemaProblems(schema), [], file);
  }
});

test('every trial record stored under evals/results validates against its schema', (t) => {
  // Raw results are git-ignored, so a fresh clone has none; the next test covers what the code writes now.
  const { files, problems } = problemsUnder(paths.results);
  t.diagnostic(`${files} stored record files checked`);
  assert.deepEqual(problems, []);
});

test('the records the current code writes validate against their schemas', () => {
  const stories = loadStories();
  const recorded = loadRecorded().find((entry) => entry.story === 'S1' && entry.expectedPass);
  const story = stories.get('S1');
  const item = story?.items.find((candidate) => candidate.id === recorded?.item);
  const arm = loadArms().get('rung0');
  const scorer = scorers.S1;
  assert.ok(recorded && story && item && arm && scorer, 'the S1 recorded case, story, arm and scorer exist');
  const builtins = loadBuiltins();
  const manifest = armManifest(arm, sessionPolicy, builtins[arm.claudeCodeVersion] ?? null, null);
  const transcript = recorded.transcript.map((event) => JSON.stringify(event)).join('\n');
  const record: TrialRecord = {
    story: story.story,
    item: item.id,
    arm: arm.id,
    armHash: manifestHash(manifest),
    fixtureHash: hashFolder(join(paths.fixtures, story.fixture)),
    repeat: 1,
    diff: recorded.diff,
    files: recorded.files ?? {},
    hiddenTestPassed: recorded.hiddenTestPassed ?? null,
    suitePassed: true,
    facts: sessionFacts(transcript),
    isolation: { ok: true, failures: [] },
    wallMs: 1234,
    exitCode: 0,
    timedOut: false,
  };
  const runDir = mkdtempSync(join(tmpdir(), 'schemas-'));
  try {
    const dir = writeTrial(runDir, record, transcript, '', manifest);
    writeTrialFile(dir, 'score.json', scorer(item, record));
    const { files, problems } = problemsUnder(runDir);
    assert.equal(files, 3, 'meta.json, score.json and arm.json were written');
    assert.deepEqual(problems, []);
  } finally {
    rmSync(runDir, { recursive: true, force: true });
  }
});

test('a planted bad record fails validation, naming the field', () => {
  const meta = schemaFor['meta.json'] ?? {};
  const good = {
    story: 'S1',
    item: 'clear-lowercase',
    arm: 'rung0',
    repeat: 1,
    files: {},
    hiddenTestPassed: true,
    suitePassed: true,
    facts: {
      model: 'claude-opus-5-5',
      claudeCodeVersion: '2.1.336',
      cwd: null,
      plugins: [],
      mcpServers: [],
      skills: [],
      tools: ['Read'],
      finalText: '',
      turns: 2,
      toolCalls: 1,
      tokens: { input: 10, output: 5, cacheRead: 0, cacheWrite: 0 },
      costUsd: 0.01,
      isError: false,
    },
    isolation: { ok: true, failures: [] },
    wallMs: 100,
    exitCode: 0,
    timedOut: false,
  };
  assert.deepEqual(validate(meta, good), []);
  const pathsOf = (value: unknown) => validate(meta, value).map((error) => error.path);
  const { wallMs: _wallMs, ...missing } = good;
  assert.deepEqual(pathsOf(missing), ['wallMs']);
  assert.deepEqual(pathsOf({ ...good, facts: { ...good.facts, tokens: { ...good.facts.tokens, output: '5' } } }), ['facts.tokens.output']);
  assert.deepEqual(pathsOf({ ...good, repeat: 0 }), ['repeat']);
  assert.deepEqual(pathsOf({ ...good, armHash: 'recorded' }), ['armHash']);
  assert.deepEqual(pathsOf({ ...good, renamed: 1 }), ['renamed']);
  assert.deepEqual(pathsOf({ ...good, isolation: { ok: true, failures: [3] } }), ['isolation.failures.0']);
});

test('the validator refuses a schema keyword it does not check, rather than ignoring it', () => {
  assert.throws(() => validate({ type: 'string', format: 'date-time' }, 'x'), /Unsupported schema keyword "format"/);
  assert.deepEqual(schemaProblems({ description: 'A record.', type: 'object', properties: { n: { type: 'integer' } } }), [
    'n: no description',
    'n: a number with no "Unit:" in its description',
  ]);
});
