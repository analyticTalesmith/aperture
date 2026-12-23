# 0011. Hash every arm, and keep every trial as an OpenTelemetry trace

Status: accepted
Date: 2026-12-09 · Revisit when: the OpenTelemetry GenAI conventions leave development status, or a second runner (such as promptfoo) needs the same records · Confidence: medium
Door: two-way

## Decision

Every arm pins its model id and Claude Code version, and everything that shapes how Claude behaves in it is hashed as one manifest. Each trial records that hash, and the runner refuses a trial that ran on anything else. Each trial also gets a trace in the OpenTelemetry GenAI conventions, built offline from its transcript, holding structure, timing, tokens, errors and scorer verdicts but no content. The cost is two small modules and a manifest to update on each Claude Code release.

## The problem

- Results are compared between arms. If a tool rule, a module file, the model or the Claude Code version changes between runs, results from two different configurations get pooled under one arm name, and nothing shows it.
- Claude Code without `--model` uses whatever its default model is that day, so a model change could arrive with no change in my code.
- Debugging a failed trial meant reading raw stream-json. That format belongs to Claude Code and isn't something other tools can open.

## What mattered

1. A changed configuration can never be silently compared with the old one.
2. A failed trial can be debugged by its shape (which tool failed, which call was slow, what was denied) without reading file contents.
3. Standard formats, so the records outlive this runner.
4. No new sessions to change the format: everything is rebuilt from stored transcripts.

## Options I considered

- **Do nothing:** keep the arm name, model and version in `meta.json` and compare by hand. Rejected: an unpinned model or an edited tool rule changes results with no visible difference in the record.
- **Hash only the model and Claude Code version.** Simpler, but misses the tool rules, settings and module files, which are exactly what the arms differ in.
- **A full manifest hash (chosen).** The arm's rung, model, Claude Code version, the reviewed built-in list for that version, the whole session policy (tool rules, settings, setting sources, permission mode) and a hash of the arm's module folder. The description is left out, so rewording a label doesn't split results. Fixtures are hashed per trial instead, because they belong to the story, not the arm.
- **Trace with Claude Code's own OpenTelemetry export.** It needs a collector running during each trial and exports what Claude Code chooses. Rejected for now: it adds a moving part to every trial and network traffic to the isolation story.
- **A home-made trace format.** Rejected: the GenAI conventions already name these spans (`invoke_agent`, `chat`, `execute_tool`) and the evaluation event, and any OpenTelemetry viewer can open OTLP JSON.
- **An offline OTLP trace from the transcript (chosen).** Pure function, rebuilt any time with `node evals/lab/cli/main.ts trace <trial-dir>`, no collector.

## Consequences

- Good: two trials with the same hash ran the same configuration; a run that drifted (a different model or version) is refused before it is scored.
- Good: every trial has a trace that opens in standard tools, tagged with the arm hash on the root span, with tool errors and permission denials marked.
- Good: traces hold no prompts, message text or tool input or output, so they can be shared more freely than transcripts.
- Bad: each Claude Code release means a new arm version and a new hash, by design; old and new results are compared, never pooled.
- Bad: the GenAI conventions are still in development status, so attribute names may change. The trace is rebuilt from transcripts, so a rename costs a code change, not sessions.
- Bad: span timings come from the transcript's event timestamps, so a model call's span starts at the previous event, not at the exact request time.
- Exit cost: low. Both are derived data; the transcripts stay the source of truth.

## How I check it

- Unit tests: the hash ignores key order and the description but changes with the model, version, any tool rule or the module files; floating model names are refused; drift is refused; a trace has the right span tree, nesting, errors and verdicts, contains no content and is the same every time it is rebuilt.
- The dry run in CI prints each arm's hash and fails on an unpinned arm.

## Advice received

None yet.

## Prediction and result

- Prediction: in M1, no trial is refused for drift, and at least one failure is diagnosed from its trace alone, without opening the transcript.
- Result, 2026-12-22: not tested. All 45 M1 trials passed the isolation proof ([M1](../results/m1.md)), but I did not record a drift refusal or a failure diagnosed from its trace alone. The trace format check below still stands.
- Format check, 2026-12-09: Jaeger 2.23 accepted the traces of all four stored trials over OTLP/HTTP with no rejected spans; its query API returned every span, attribute and error intact, with no content; its GenAI view recognised the agent, model-call and tool-call spans by type.

## Links

[0014](0014-compare-arms-per-item.md), [0010](0010-eval-isolation.md), [eval-lab design](../design/eval-lab.md). OpenTelemetry GenAI semantic conventions: github.com/open-telemetry/semantic-conventions-genai.
