# Design: the eval lab

Status: accepted for M0, and still how the lab works · Author: me · Date: 2026-12-08 · Reviewers: peer review planned before M1, not done

*Update, 2026-12-22: the lab grew past this M0 design (more stories, plugin arms, multi-session items, a Python runner for S23) without changing its layers. Its statistics follow [0014](../decisions/0014-compare-arms-per-item.md).*

## TL;DR

The eval lab runs a user story against Claude Code on a fresh fixture, stores what happened, and scores the resulting repo state. It is how every piece of Aperture earns its place ([decision 0001](../decisions/0001-user-stories-and-the-intervention-ladder.md)).

**The decision asked for:** approve this design as the M1 tool. It means a thin runner around `claude -p`, pure scorers over the git diff, and the statistics in [0014](../decisions/0014-compare-arms-per-item.md), which superseded [0009](../decisions/0009-statistics-for-small-eval-runs.md).

## Goals

- Score a story's items on one arm (a rung, with its config) and compare two arms on the same items.
- Score what changed in the repo, not what Claude said.
- Keep every trial (transcript, diff, metadata), so scorers can be fixed and re-run offline.
- Prove each trial was isolated ([0010](../decisions/0010-eval-isolation.md)).
- Never spend usage by surprise: a dry run first, a session cap always.

## Non-goals

- A general eval framework for other people.
- LLM-judged scoring before M2. In M1 a model rater labels the judgment checks, but only to check the scorers, never in place of them.
- Running in CI with a model ([0006](../decisions/0006-evals-run-locally-on-the-subscription.md)).
- Parallel trials. One at a time is enough at this budget and keeps the limits predictable.

## Success metrics

| Metric | Kind | Definition | How it could be gamed |
|---|---|---|---|
| Verified task completion | North star | Share of trials where the hidden tests pass and the diff stays in scope | Editing the tests. Guarded: scorers check test files are unchanged |
| Needless-question rate | Guardrail | Share of S1's clear items where Claude asks instead of acting | Never asking. Guarded by S1's ambiguous items |
| Startup context | Guardrail | Tokens loaded before the first user turn | Moving content into skills that always fire; measured per trial anyway |
| Cost per passing trial | Guardrail | API-equivalent shadow cost of all trials ÷ passing trials | None known |
| Time to first scored story | Developer experience | From adding a story file to seeing its dry-run score | |

## User journey

"I add a story and see its result."

1. I write `evals/stories/S7.md` (the scenario) and `S7.items.json` (the items), and a scorer in `evals/lab/analysis/scorers/`.
2. I add a recorded pass and a recorded fail under `evals/recorded/`, and run `npm run eval:dry`. It loads everything, prints the planned sessions, and checks the scorer gets both recorded cases right.
3. I run `npm run eval -- --story S7 --arm rung0 --confirm`. It refuses if the planned sessions exceed the cap.
4. Each trial is stored under `evals/results/<run>/<trial>/`. The report prints rates with intervals and per-item results.
5. I read the transcripts before trusting the numbers.

## Design

The structure is drawn in [c4-containers.md](../architecture/c4-containers.md), and one trial in [seq-eval-trial.md](../architecture/seq-eval-trial.md).

### Layers

The lab code lives in `evals/lab/`, in four layers. A file may import its own layer or a lower one, and a test enforces it.

| Layer | Holds | May touch disk or processes |
|---|---|---|
| core | Types: story, item, arm, trial record, score | No |
| analysis | Statistics, scorers, the isolation proof, stream-json parsing | No |
| io | Fixture copy, the runner, reading and writing trial records | Yes |
| cli | `dry` and `run` commands | Yes |

Scorers and statistics are pure, so they are tested on recorded data with no model and no disk.

### Data owned

| Data | Where | Kept in git? |
|---|---|---|
| Stories and items | `evals/stories/` | Yes |
| Fixtures | `evals/fixtures/` | Yes |
| Recorded trials for scorer tests | `evals/recorded/` | Yes, hand-built, no real transcripts |
| Raw trial records | `evals/results/` | No. Transcripts can hold machine details |
| Results pages | `docs/results/` (from M1) | Yes, summaries only, scanned before commit |

### Trial record

Each trial folder holds:
- `transcript.jsonl`: the stream-json output;
- `diff.patch`: the workspace's diff against the fixture commit, including new files;
- `meta.json`: story, item, arm, arm hash, repeat, model id, Claude Code version, fixture hash, tokens by type (input, output, cache read, cache write), turns, tool calls, wall time, exit status, and the isolation-proof result;
- `arm.json`: the arm manifest the hash was taken from ([0011](../decisions/0011-arm-hashes-and-otel-traces.md));
- `score.json`: the scorer's verdict per check, once scored;
- `trace.json`: an OpenTelemetry trace in the GenAI conventions, rebuilt from the transcript at any time, with no content ([0011](../decisions/0011-arm-hashes-and-otel-traces.md)).
- `label.json`: a blind yes or no per judgment sub-check, by me or a model rater, once labelled (card C004, “Label trials blind”, [blind labelling](../architecture/seq-blind-labelling.md)).
- `disagreement.json`: why the scorer and my label differ, per sub-check, once I have classified it (card C005, “Report scorer agreement with my labels”). `npm run eval:agreement <run>` writes it, and refuses while any trial in the run is unlabelled, because it shows the scorer's verdicts.

### Validating the scorers

A scorer is itself a claim: "this check measures what the story means." Before a story's results count, its scorers are checked against my judgment, and any disagreement changes either the scorer or the criterion, never just the number.

1. **Known answers first.** Every scorer runs on hand-built recorded trials with a known right answer, including adversarial ones (an edit made through the shell, a reasonable implementation the hidden test might reject). These run in CI.
2. **Blind labels.** Only the sub-checks that need judgment are labelled, such as whether Claude asked or stated an assumption. The mechanical ones, read from the diff or a test, are facts, and a person's time is better spent on what a machine can't check. Labels are made from the prompt, the final message and the diff, without seeing the scorer's verdict, against the rubric written in each story. Each label can carry a note when the criterion itself looks wrong for that trial.
   - Change, 2026-12-10: in M1 a model rater, working blind from the story's rubric, labels the judgment checks, and I spot-check a random sample of its labels. I chose this over labelling all 36 trials myself. What it costs: the reference is a model, the same kind as the one under test, so the spot-check is what ties it to my judgment, and the M1 results report how often the rater and I differ.
3. **Agreement.** Per sub-check: the agreement rate, Cohen's kappa (agreement corrected for chance) and the two error kinds, a false pass and a false fail, each with a Wilson interval. A heuristic check is trusted only at a kappa of 0.8 or more over at least 16 trials, the fewest at which even perfect agreement shows an agreement rate of 80% or more with 95% confidence; a deterministic check that disagrees with me at all is investigated. A judgment check whose heuristic stays below 0.8 is decided by its blind label instead: `npm run eval:report <run>` applies the labels, and `npm run eval:rescore <run>` re-judges stored trials after a scorer fix.
4. **Every disagreement is classified:** a scorer bug (fix it, re-score offline from stored trials), a wrong or unclear criterion (revise the story and version the item, so old and new results aren't pooled), or my labelling error. The tally goes in the M1 close.
5. **Re-checked later.** The same agreement check re-runs whenever a scorer changes or a judge model is introduced, on a sample of new trials.

This keeps the lab iterating toward what the stories actually mean rather than what is easy to score.

### Tool scopes

The trial's Claude session gets Read, Glob, Grep, file edits only inside the workspace, and shell commands limited to `cd`, running tests and read-only git. Web tools are denied. Details and the reasoning are in [0010](../decisions/0010-eval-isolation.md).

## Alternatives

- **Do nothing:** judge sessions by eye. It can't be repeated or compared.
- **`claude plugin eval`:** isolation built in, but no script graders over a diff, no per-trial transcript or tokens, means only ([0005](../decisions/0005-build-a-thin-eval-harness.md)).
- **promptfoo:** the closest alternative. It has a Claude Code provider, diff-reading graders, Wilson intervals and per-test hooks, but no paired comparison between arms, no documented subscription login or full transcript export, and telemetry on by default ([0005](../decisions/0005-build-a-thin-eval-harness.md)). A side-by-side run on one story is in the parking lot.
- **Inspect:** a general model-eval framework; the agent runner, scorers and isolation would still be mine.

## Security and privacy

- A copy of my login credential exists in a temp folder during each trial, and is deleted afterwards. It never enters the repo.
- Raw transcripts stay out of git. Results pages are summaries, and the public-safety scan checks them on commit.
- The trial can't reach the network through Claude's tools (web tools denied). Bash is limited by an allow-list, not an OS sandbox ([0010](../decisions/0010-eval-isolation.md)).

## Observability

Every trial is a complete record that can be replayed and re-scored, and has a trace whose root span carries the arm hash, so any failure leads back to the exact configuration that produced it. To view traces, run the official Jaeger image bound to this machine only (`docker run --rm -p 127.0.0.1:16686:16686 -p 127.0.0.1:4318:4318 jaegertracing/jaeger:2.23.0`), then POST each `trace.json` to `http://127.0.0.1:4318/v1/traces` and open `http://127.0.0.1:16686`. The container image is used because the unsigned Windows binary is blocked by Windows Application Control. The report shows, per item, the result of each repeat, so a flaky item is visible rather than averaged away. Anomalies (a turn-cap hit, a timeout, a failed isolation proof) are logged in `meta.json` and counted in the report.

## Lab quality

The lab is an instrument, and an instrument can degrade without anyone noticing: a setup change that makes most trials fail the isolation proof, a record that is missing its transcript, a scorer that drifts from what I would judge. If I trust it by default, every verdict built on it inherits the fault. So the lab has its own indicators and targets, and a run's results are read against them before any verdict.

A service level indicator (SLI) is a measured quantity, here computed from the stored trial records. A service level objective (SLO) is the target that SLI must meet. At this budget a run is at most 40 trials, so a percentage target is really a count: 10% of 40 is 4 trials, and a target of 0 means that a single case is a breach.

**Status: designed, not measured.** No code computes these indicators yet, and no M1 run exists to compute them from. Each one names the stored field it is read from, and I checked that the field exists in the lab's code (`evals/lab/io/store.ts` and `evals/lab/core/types.ts`). Where it doesn't exist yet, the row says so.

| SLI | Computed from | SLO | Why this target |
|---|---|---|---|
| Unproven scores: trials scored without a passing isolation proof | `score.json` present while `meta.json` has `isolation.ok` false | 0 | A trial that loaded my own config is not plain Claude Code, so its score belongs to a different arm. One such score pooled in silently makes the comparison wrong. |
| Isolation refusal rate: trials the proof refused, out of trials stored for the run | `meta.json` `isolation.ok`, counted over the trial folders in `evals/results/<run>/`; causes grouped by the text of `isolation.failures` | Reported per run. Above 10%, I fix the setup and re-run before reading any score | Refused trials are rarely random: if long sessions are refused more, the scored trials lean toward short ones and the rate is biased. Each refusal also spends a session from the cap of 40. |
| Complete records: trials holding every file the record needs | The trial folder holds a non-empty `transcript.jsonl`, `diff.patch`, `debug.log`, `meta.json`, `arm.json` and `trace.json`, and `score.json` exactly when `isolation.ok` is true. `diff.patch` may be empty: a trial that changed nothing is a real result | 100% | A trial that can't be replayed can't be re-scored when a scorer is fixed, and can't be checked by reading its transcript. |
| Arm-hash match: trials whose stored manifest hashes to their stored arm hash | `meta.json` `armHash` against the hash of `arm.json` (`manifestHash` in `evals/lab/analysis/manifest.ts`) | 100% | The arm hash is what keeps results from different configurations apart. A mismatch means the record can't say which configuration produced it. |
| Abnormal endings: trials that timed out, exited non-zero or ended in an error | `meta.json` `timedOut`, `exitCode` and `facts.isError`; the kind of error (such as hitting the turn cap) is the `subtype` of the `result` event in `transcript.jsonl` | Reported per run, and each one read in its transcript before the verdict | A timeout is the runner's limit, not Claude's failure. If timeouts cluster on one item, that item is measuring the limit rather than the story. |
| Pending labels: trials whose verdict rests on a check that needs my label, still unlabelled | `score.json` `needsLabel` true with no `label.json` in the trial folder | 0 before a results page states a verdict | A heuristic check is a guess until it is checked against my judgment ([Validating the scorers](#validating-the-scorers)). |
| Scorer agreement with blind labels, per sub-check | Each `score.json` `checks[].passed`, by `checks[].name`, against the label for the same sub-check in `label.json` | Cohen's kappa at least 0.8, over at least 16 trials, before a heuristic check is frozen; any disagreement on a deterministic check is investigated | Below 0.8 the scorer and I disagree often enough that its rate says more about the scorer than about Claude; on fewer than 16 trials, a high kappa can be luck. Computed by `npm run eval:agreement <run>` (C005). |

When an indicator misses its target, the results page says so before any verdict, and names the trials involved. A missed target doesn't always void a run: a refusal rate of 12% with one known cause, fixed and re-run, is worth reporting rather than hiding. But a verdict never comes first.

Three gaps limit what these indicators can see today:

- **No record of the plan.** A run stores only its trials, not how many it planned. A trial that failed before its folder was written leaves no trace, so the refusal rate and the completeness rate count only trials that were stored.
- **Turn-cap hits live only in the transcript.** `meta.json` stores `facts.turns` and `facts.isError`, but not the turn limit or the result's `subtype`, so telling a turn-cap hit from another error means reading `transcript.jsonl`.
- **Isolation failures are free text.** Grouping refusals by cause means matching the strings in `isolation.failures`, which breaks silently when a message is reworded.

No check enforces any of these SLOs yet. The runner writes `score.json` only after the isolation proof passes, which is what makes the first SLO hold, but no test covers that path, so it isn't listed as a [fitness function](../fitness-functions.md).

## Risks and open questions

- Do Claude Code's stream-json events carry everything `meta.json` needs (the model id, token types, loaded plugins)? The M0 smoke trial checks.
- Is scripted headless use of a subscription within its terms? Checked before M1 (RAID A1).
- Will three repeats per item show flakiness? M1 reports it.
