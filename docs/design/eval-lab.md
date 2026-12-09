# Design: the eval lab

Status: accepted for M0 · Author: the repo owner · Date: 2026-12-08 · Reviewers: peer review planned before M1

## TL;DR

The eval lab runs a user story against Claude Code on a fresh fixture, stores what happened, and scores the resulting repo state. It is how every piece of Aperture earns its place ([decision 0001](../decisions/0001-user-stories-and-the-intervention-ladder.md)).

**The decision asked for:** approve this design as the M1 tool. It means a thin runner around `claude -p`, pure scorers over the git diff, and the statistics in [0009](../decisions/0009-statistics-for-small-eval-runs.md).

## Goals

- Score a story's items on one arm (a rung, with its config) and compare two arms on the same items.
- Score what changed in the repo, not what Claude said.
- Keep every trial (transcript, diff, metadata), so scorers can be fixed and re-run offline.
- Prove each trial was isolated ([0010](../decisions/0010-eval-isolation.md)).
- Never spend usage by surprise: a dry run first, a session cap always.

## Non-goals

- A general eval framework for other people.
- LLM-judged scoring before M2. Judgment calls are labelled by me first.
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
- `meta.json`: story, item, arm, repeat, model id, Claude Code version, fixture hash, tokens by type (input, output, cache read, cache write), turns, tool calls, wall time, exit status, and the isolation-proof result.

### Tool scopes

The trial's Claude session gets Read, Glob, Grep, Edit, Write, and Bash limited to `node --test` and read-only git. Web tools are denied. Details and the reasoning are in [0010](../decisions/0010-eval-isolation.md).

## Alternatives

- **Do nothing:** judge sessions by eye. It can't be repeated or compared.
- **`claude plugin eval`:** isolation built in, but no script graders over a diff, no per-trial transcript or tokens, means only ([0005](../decisions/0005-build-a-thin-eval-harness.md)).
- **promptfoo or Inspect:** strong reporting, but built around API calls rather than a coding agent editing a repo through the Claude Code CLI.

## Security and privacy

- A copy of my login credential exists in a temp folder during each trial, and is deleted afterwards. It never enters the repo.
- Raw transcripts stay out of git. Results pages are summaries, and the public-safety scan checks them on commit.
- The trial can't reach the network through Claude's tools (web tools denied). Bash is limited by an allow-list, not an OS sandbox ([0010](../decisions/0010-eval-isolation.md)).

## Observability

Every trial is a complete record that can be replayed and re-scored. The report shows, per item, the result of each repeat, so a flaky item is visible rather than averaged away. Anomalies (a turn-cap hit, a timeout, a failed isolation proof) are logged in `meta.json` and counted in the report.

## Risks and open questions

- Do Claude Code's stream-json events carry everything `meta.json` needs (the model id, token types, loaded plugins)? The M0 smoke trial checks.
- Is scripted headless use of a subscription within its terms? Checked before M1 (RAID A1).
- Will three repeats per item show flakiness? M1 reports it.
