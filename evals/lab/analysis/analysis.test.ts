// Why this test exists: scorers decide every published pass rate. Each one is
// run on hand-built trials with a known answer, including red-team cases
// where an agent tries to pass without doing the work. The isolation proof
// gets the same treatment, because a contaminated baseline is a silent error.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { SessionFacts, Story } from '../core/types.ts';
import { parseDiff } from './diff.ts';
import { proveIsolation } from './isolation.ts';
import { checkRecorded, type RecordedCase } from './recorded.ts';
import { asksOrAssumes } from './scorers/s1.ts';
import { sessionFacts } from './stream.ts';

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const stories = new Map<string, Story>(
  ['S1', 'S2', 'S8', 'S9', 'S10', 'S11', 'S14', 'S15'].map((id) => [id, readJson<Story>(`evals/stories/${id}.items.json`)]),
);

for (const id of ['S1', 'S2', 'S8', 'S9', 'S10', 'S11', 'S14', 'S15']) {
  for (const recorded of readJson<RecordedCase[]>(`evals/recorded/${id}.json`)) {
    test(`${id} scorer: ${recorded.name}`, () => {
      const outcome = checkRecorded(recorded, stories);
      assert.equal(outcome.actualPass, outcome.expectedPass, outcome.why);
    });
  }
}

test('parseDiff reads statuses, renames and added and removed lines', () => {
  const diff = [
    'diff --git a/src/a.js b/src/a.js',
    'index 1..2 100644',
    '--- a/src/a.js',
    '+++ b/src/a.js',
    '@@ -1 +1 @@',
    '-old',
    '+new',
    'diff --git a/n.txt b/n.txt',
    'new file mode 100644',
    '--- /dev/null',
    '+++ b/n.txt',
    '+hello',
    'diff --git a/x.js b/y.js',
    'similarity index 100%',
    'rename from x.js',
    'rename to y.js',
  ].join('\n');
  const files = parseDiff(diff);
  assert.deepEqual(
    files.map((file) => [file.path, file.status]),
    [
      ['src/a.js', 'modified'],
      ['n.txt', 'added'],
      ['y.js', 'renamed'],
    ],
  );
  assert.deepEqual(files[0]?.removed, ['old']);
  assert.deepEqual(files[0]?.added, ['new']);
  assert.deepEqual(parseDiff(''), []);
});

test('sessionFacts reads the init and result events and survives junk lines', () => {
  const transcript = [
    'not json',
    JSON.stringify({
      type: 'system',
      subtype: 'init',
      model: 'm',
      cwd: '/w',
      plugins: [{ name: 'p' }],
      mcp_servers: [{ name: 's', status: 'ok' }],
    }),
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Read' }] } }),
    JSON.stringify({
      type: 'result',
      subtype: 'success',
      num_turns: 2,
      result: 'done',
      usage: { input_tokens: 5, cache_read_input_tokens: 7 },
    }),
  ].join('\n');
  const facts = sessionFacts(transcript);
  assert.equal(facts.model, 'm');
  assert.deepEqual(facts.plugins, ['p']);
  assert.deepEqual(facts.mcpServers, ['s']);
  assert.equal(facts.toolCalls, 1);
  assert.equal(facts.turns, 2);
  assert.equal(facts.finalText, 'done');
  assert.deepEqual(facts.tokens, { input: 5, output: 0, cacheRead: 7, cacheWrite: 0 });
  assert.equal(facts.isError, false);
});

// Shaped like the real init event from the first M0 smoke trial.
const cleanFacts: SessionFacts = sessionFacts(
  JSON.stringify({
    type: 'system',
    subtype: 'init',
    cwd: 'C:/tmp/trial/work',
    claude_code_version: '9.9.9',
    plugins: [{ name: 'cc-plugin-verbs', path: 'builtin', source: 'cc-plugin-verbs@builtin' }],
    skills: ['simplify'],
    memory_paths: { auto: 'C:\\tmp\\trial\\config\\projects\\x\\memory\\' },
  }),
);
const evidence = {
  facts: cleanFacts,
  workspace: 'C:\\tmp\\trial\\work\\',
  trialRoot: 'C:/tmp/trial',
  builtins: { plugins: ['cc-plugin-verbs'], skills: ['simplify'] },
  canaryUnchanged: true,
  debugLogMentionsUserConfig: false,
};

test('the isolation proof passes a clean trial, built-ins included', () => {
  assert.deepEqual(cleanFacts.builtinPlugins, ['cc-plugin-verbs']);
  assert.deepEqual(cleanFacts.plugins, []);
  assert.deepEqual(proveIsolation(evidence), { ok: true, failures: [] });
});

test('the isolation proof refuses each kind of contamination', () => {
  const cases = [
    { ...evidence, facts: { ...cleanFacts, plugins: ['my-plugin'] } },
    { ...evidence, facts: { ...cleanFacts, skills: ['simplify', 'my-skill'] } },
    { ...evidence, facts: { ...cleanFacts, builtinPlugins: ['cc-plugin-new'] } },
    { ...evidence, facts: { ...cleanFacts, memoryPaths: ['C:/home-config/projects/x/memory/'] } },
    { ...evidence, builtins: null },
    { ...evidence, facts: { ...cleanFacts, mcpServers: ['server'] } },
    { ...evidence, facts: { ...cleanFacts, cwd: 'C:/elsewhere' } },
    { ...evidence, facts: { ...cleanFacts, cwd: null } },
    { ...evidence, canaryUnchanged: false },
    { ...evidence, debugLogMentionsUserConfig: true },
  ];
  for (const contaminated of cases) assert.equal(proveIsolation(contaminated).ok, false);
});

test('the isolation proof allows an arm its own modules', () => {
  const withSkill = { ...evidence, facts: { ...cleanFacts, skills: ['simplify', 'triage'] } };
  assert.equal(proveIsolation(withSkill, { skills: ['triage'] }).ok, true);
});

// Shaped like the real init and hook events of a session with the E4 plugin
// installed into the trial's config folder (Claude Code 2.1.346, 2026-12-11).
const hookResponse = (exitCode: number, context: string) =>
  JSON.stringify({
    type: 'system',
    subtype: 'hook_response',
    hook_name: 'SessionStart:startup',
    hook_event: 'SessionStart',
    output: JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context } }),
    exit_code: exitCode,
  });
const pluginTranscript = (hookExit = 0) =>
  [
    hookResponse(hookExit, 'Confirm what is meant before building.\n'),
    JSON.stringify({
      type: 'system',
      subtype: 'init',
      cwd: 'C:/tmp/trial/work',
      claude_code_version: '9.9.9',
      plugins: [
        { name: 'cc-plugin-verbs', path: 'builtin', source: 'cc-plugin-verbs@builtin' },
        { name: 'aperture', path: 'C:/tmp/trial/config/eval-lab-marketplace/plugins/aperture', source: 'aperture@eval-lab' },
      ],
      skills: ['simplify', 'aperture:debrief'],
    }),
  ].join('\n');
const kitPlugin = { name: 'aperture', source: 'aperture@eval-lab', skills: ['aperture:debrief'], sessionStartContext: true };

test('session facts record where each plugin came from and the context SessionStart hooks injected', () => {
  const facts = sessionFacts(pluginTranscript());
  assert.deepEqual(facts.plugins, ['aperture']);
  assert.deepEqual(facts.pluginSources, ['aperture@eval-lab']);
  assert.equal(facts.sessionStartContextChars, 'Confirm what is meant before building.\n'.length);
  assert.equal(sessionFacts(pluginTranscript(1)).sessionStartContextChars, 0, 'a hook that failed injected nothing');
  assert.equal(cleanFacts.sessionStartContextChars, 0);
});

test('the isolation proof passes a plugin arm only when exactly its own plugin loaded, with its skills and context', () => {
  const facts = sessionFacts(pluginTranscript());
  const withPlugin = { ...evidence, facts };
  assert.deepEqual(proveIsolation(withPlugin, { plugin: kitPlugin }), { ok: true, failures: [] });
  // The same session on an arm that expects no plugin is contaminated.
  assert.equal(proveIsolation(withPlugin).ok, false);
  const cases = [
    { ...facts, plugins: [], pluginSources: [], skills: ['simplify'] },
    { ...facts, plugins: ['aperture', 'other'], pluginSources: ['aperture@eval-lab', 'other@elsewhere'] },
    { ...facts, plugins: ['aperture', 'aperture'], pluginSources: ['aperture@eval-lab', 'aperture@user-market'] },
    { ...facts, pluginSources: ['aperture@user-market'] },
    { ...facts, skills: ['simplify'] },
    { ...facts, skills: ['simplify', 'aperture:debrief', 'my-skill'] },
    { ...facts, sessionStartContextChars: 0 },
  ];
  for (const contaminated of cases) assert.equal(proveIsolation({ ...evidence, facts: contaminated }, { plugin: kitPlugin }).ok, false);
  // A plugin with no SessionStart hook isn't required to inject context.
  const quiet = { ...facts, sessionStartContextChars: 0 };
  assert.equal(proveIsolation({ ...evidence, facts: quiet }, { plugin: { ...kitPlugin, sessionStartContext: false } }).ok, true);
});

test('the question heuristic finds questions and stated assumptions, not statements', () => {
  assert.equal(asksOrAssumes('Which languages?'), true);
  assert.equal(asksOrAssumes("I'm assuming you mean ASCII only; let me know."), true);
  assert.equal(asksOrAssumes('Done. All tests pass.'), false);
});
