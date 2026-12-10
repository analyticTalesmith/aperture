// Why this test exists: results are compared by arm hash and debugged from traces (decision 0011). A hash that missed a change would pool different configurations, and a trace that leaked content would put file contents into a shareable artifact.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Arm, SessionPolicy } from '../core/types.ts';
import { armManifest, armProblems, canonicalJson, driftFailures, manifestHash } from './manifest.ts';
import { transcriptToTrace } from './trace.ts';

const arm: Arm = { id: 'rung0', rung: 0, description: 'plain', model: 'claude-opus-5-5', claudeCodeVersion: '2.1.336', modules: null };
const policy: SessionPolicy = {
  settingSources: 'project',
  permissionMode: 'dontAsk',
  strictMcpConfig: true,
  allowedTools: ['Read', 'Edit(./**)'],
  deniedTools: ['WebFetch'],
  settings: { permissions: { blockWritesOutsideWorkingDirectories: true } },
};
const builtins = { plugins: ['cc-plugin-verbs'], skills: [] };
const hashOf = (a: Arm, p: SessionPolicy, modules: string | null = null) => manifestHash(armManifest(a, p, builtins, modules));

test('the arm hash ignores key order but changes with anything that shapes behaviour', () => {
  assert.equal(canonicalJson({ b: 1, a: { d: 2, c: 3 } }), canonicalJson({ a: { c: 3, d: 2 }, b: 1 }));
  const base = hashOf(arm, policy);
  assert.equal(hashOf({ ...arm }, { ...policy }), base);
  assert.notEqual(hashOf({ ...arm, model: 'claude-sonnet-5-5' }, policy), base);
  assert.notEqual(hashOf({ ...arm, claudeCodeVersion: '2.1.337' }, policy), base);
  assert.notEqual(hashOf(arm, { ...policy, allowedTools: ['Read', 'Edit'] }), base);
  assert.notEqual(hashOf(arm, policy, 'abc123'), base);
  // The description is a label for people; rewording it must not split results.
  assert.equal(hashOf({ ...arm, description: 'reworded' }, policy), base);
});

test('an arm must pin a full model id and an exact, reviewed Claude Code version', () => {
  const reviewed = { '2.1.336': builtins };
  assert.deepEqual(armProblems(arm, reviewed), []);
  for (const model of ['opus', 'default', 'claude-opus', 'claude-opus-latest'])
    assert.equal(armProblems({ ...arm, model }, reviewed).length, 1, model);
  assert.equal(armProblems({ ...arm, claudeCodeVersion: 'latest' }, reviewed).length, 1);
  assert.match(armProblems({ ...arm, claudeCodeVersion: '2.1.400' }, reviewed)[0] ?? '', /no reviewed built-in list/);
});

test('a trial that ran on a different model or Claude Code version is refused', () => {
  assert.deepEqual(driftFailures(arm, 'claude-opus-5-5', '2.1.336'), []);
  assert.equal(driftFailures(arm, 'claude-sonnet-5-5', '2.1.336').length, 1);
  assert.equal(driftFailures(arm, 'claude-opus-5-5', null).length, 1);
});

const line = (event: object) => JSON.stringify(event);
const secret = 'SECRET-FILE-CONTENT';
const transcript = [
  line({
    type: 'system',
    subtype: 'init',
    session_id: 's1',
    model: 'claude-opus-5-5',
    claude_code_version: '2.1.336',
    written_at: '2026-12-09T10:00:00.000Z',
  }),
  line({
    type: 'assistant',
    timestamp: '2026-12-09T10:00:01.000Z',
    message: {
      id: 'm1',
      model: 'claude-opus-5-5',
      usage: { input_tokens: 10, cache_read_input_tokens: 90, output_tokens: 5 },
      content: [{ type: 'tool_use', id: 't1', name: 'Read', input: { file_path: secret } }],
    },
  }),
  line({
    type: 'user',
    timestamp: '2026-12-09T10:00:01.500Z',
    message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: secret }] },
  }),
  line({
    type: 'assistant',
    timestamp: '2026-12-09T10:00:03.000Z',
    parent_tool_use_id: 't1',
    message: { id: 'm-sub', model: 'claude-opus-5-5', content: [{ type: 'text', text: secret }] },
  }),
  line({
    type: 'assistant',
    timestamp: '2026-12-09T10:00:04.000Z',
    message: { id: 'm2', model: 'claude-opus-5-5', content: [{ type: 'tool_use', id: 't2', name: 'Write', input: { content: secret } }] },
  }),
  line({
    type: 'system',
    subtype: 'permission_denied',
    tool_use_id: 't2',
    decision_reason_type: 'rule',
    written_at: '2026-12-09T10:00:04.100Z',
  }),
  line({
    type: 'user',
    timestamp: '2026-12-09T10:00:04.200Z',
    message: { content: [{ type: 'tool_result', tool_use_id: 't2', is_error: true, content: secret }] },
  }),
  line({
    type: 'assistant',
    timestamp: '2026-12-09T10:00:06.000Z',
    message: { id: 'm3', model: 'claude-opus-5-5', stop_reason: 'end_turn', content: [{ type: 'text', text: secret }] },
  }),
  line({
    type: 'result',
    subtype: 'success',
    num_turns: 3,
    total_cost_usd: 0.01,
    result: secret,
    usage: { input_tokens: 10, output_tokens: 9 },
    written_at: '2026-12-09T10:00:06.100Z',
  }),
].join('\n');

test('a transcript becomes a GenAI span tree with the arm hash, errors, nesting and verdicts, and no content', () => {
  const score = { item: 'x', repeat: 1, passed: false, needsLabel: false, checks: [{ name: 'hidden test passes', passed: false }] };
  const trace = transcriptToTrace(transcript, { story: 'S1', item: 'x', arm: 'rung0', armHash: 'abc', repeat: 1, score });
  type Span = {
    name: string;
    spanId: string;
    parentSpanId?: string;
    startTimeUnixNano: string;
    endTimeUnixNano: string;
    attributes: { key: string; value: Record<string, unknown> }[];
    events: { name: string }[];
  };
  const spans = (trace as { resourceSpans: { scopeSpans: { spans: Span[] }[] }[] }).resourceSpans[0]?.scopeSpans[0]?.spans ?? [];
  const attr = (span: Span | undefined, key: string) => span?.attributes.find((a) => a.key === key)?.value;
  const byName = (name: string) => spans.filter((span) => span.name === name);

  const [root] = byName('invoke_agent claude-code');
  assert.deepEqual(attr(root, 'gen_ai.agent.version'), { stringValue: 'abc' });
  assert.equal(root?.parentSpanId, undefined);
  assert.equal(byName('chat claude-opus-5-5').length, 4);
  const [read] = byName('execute_tool Read');
  const [write] = byName('execute_tool Write');
  assert.equal(read?.parentSpanId, root?.spanId);
  assert.equal(BigInt(read?.endTimeUnixNano ?? 0) - BigInt(read?.startTimeUnixNano ?? 0), 500_000_000n);
  assert.deepEqual(attr(write, 'error.type'), { stringValue: 'permission_denied' });
  // The subagent's model call sits under the tool call that started it.
  const sub = spans.find((span) => attr(span, 'gen_ai.response.id')?.stringValue === 'm-sub');
  assert.equal(sub?.parentSpanId, read?.spanId);
  // Input tokens include cached ones, per the conventions.
  assert.deepEqual(
    attr(
      spans.find((span) => attr(span, 'gen_ai.response.id')?.stringValue === 'm1'),
      'gen_ai.usage.input_tokens',
    ),
    { intValue: '100' },
  );
  assert.deepEqual(
    root?.events.map((event) => event.name),
    ['gen_ai.evaluation.result'],
  );
  assert.equal(JSON.stringify(trace).includes(secret), false, 'the trace must hold no content');
});

test('a trace is the same every time it is rebuilt from the same transcript', () => {
  const context = { story: 'S1', item: 'x', arm: 'rung0', armHash: 'abc', repeat: 1 };
  assert.equal(JSON.stringify(transcriptToTrace(transcript, context)), JSON.stringify(transcriptToTrace(transcript, context)));
});
