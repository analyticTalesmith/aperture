# 0005. Build a thin eval harness instead of adopting `claude plugin eval`

Status: accepted
Date: 2026-12-08 · Revisit when: each Claude Code release; or `claude plugin eval` gains custom graders and transcript export · Confidence: medium
Door: two-way

## Decision

I build a thin harness that runs `claude -p` headless, stores each trial's transcript, diff and metadata, and scores the repo state with my own code. I use `claude plugin eval` as prior art and check it again at each release. It can't score a git diff or export per-trial tokens, and those are the two things my stories depend on. The cost is a small runner I have to maintain.

## The problem

Every story needs a harness that:
- runs Claude Code on a fresh copy of a fixture;
- keeps my own Claude Code config out of the baseline arm;
- scores what changed in the repo, including writes made through the shell;
- keeps the full transcript so I can read it and re-score it offline;
- records tokens, turns and time for cost;
- compares arms on the same items with intervals, not only means.

## What mattered

1. Score the repo state from the git diff. Scoring what Claude says it did can be fooled; the diff can't.
2. Keep every transcript and diff, so a scorer fix is re-scored offline with no new sessions.
3. Per-trial tokens, turns and time.
4. Proven isolation from my user config.
5. The least code to own.

## Options I considered

- **Do nothing:** run sessions by hand and judge them by eye. Rejected: it can't be repeated, compared or re-scored.
- **`claude plugin eval`** (Claude Code's built-in plugin evals, checked against version 2.1.336 and its docs).
  - Pro: isolation is built in, it works on a subscription login, and it has deterministic and LLM graders, a with-and-without-plugin comparison, and JSON output.
  - Con: no custom-code graders, so it can't run a script over the git diff; no per-run token or transcript export; means and deltas only, no intervals; only two arms (with and without one plugin); its OS sandbox isn't available on native Windows.
  - Rejected for now, revisited at each release.
- **A general eval framework (promptfoo, Inspect).** Pro: mature statistics and reporting. Con: built around model API calls, not a coding agent editing a repo through Claude Code; the subscription runs through the CLI, not an API key. Adapting one costs more than a thin runner.
- **A thin custom runner.** Chosen. It meets criteria 1 to 4. It stays thin because Claude Code does the agent work, and my code only prepares the fixture, captures the output and scores it.

## Consequences

- Good: scorers are plain functions over a diff and a transcript, tested without a model.
- Good: every trial is kept, so scorers can change after the fact.
- Bad: I own the runner, including following changes to Claude Code's flags and output format.
- Bad: I have to build and prove isolation myself ([0010](0010-eval-isolation.md)).
- Exit cost: low. Stories and scorers are separate from the runner, so moving to `claude plugin eval` later means writing case files and keeping my statistics on top of its JSON.

## How I check it

- The dry run in CI exercises the loader and every scorer on recorded trials.
- The smoke trial in M0 proves the runner captures a complete trial record.
- At each Claude Code release, I re-read the plugin-eval docs and update this record if the gaps close.

## Advice received

None yet.

## Prediction and result

- Prediction: the runner stays under 300 lines through M2.
- Result: pending M2.

## Links

[Eval-lab design](../design/eval-lab.md), [0006](0006-evals-run-locally-on-the-subscription.md), [0010](0010-eval-isolation.md). Claude Code plugin evals: code.claude.com/docs/en/plugin-evals.
