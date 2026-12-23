# 0005. Build a thin eval harness instead of adopting `claude plugin eval`

Status: accepted
Date: 2026-12-08 · Revisit when: each Claude Code release; or `claude plugin eval` gains custom graders and transcript export; or promptfoo's Claude Code provider is shown to work on my subscription and keep full transcripts · Confidence: medium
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
- **promptfoo** (checked against its docs and release 0.127.0 on 2026-12-09). The closest alternative.
  - Pro: MIT-licensed and widely used, so results in its format are easy for others to read and re-run. It has a Claude Code provider (`anthropic:claude-code`) that runs in a fresh copy of a working folder, takes tool allow-lists and a turn cap, and reports tokens, cost and tool calls. JavaScript graders can read the workspace and a diff against the starting commit. It reports Wilson intervals across repeats, has per-test setup and teardown hooks, and exports JSON and JSONL.
  - Con: no paired comparison between arms, no pass^k and no equivalence test, so my statistics code stays either way. It doesn't export the session's `init` event, which my isolation proof reads, nor a full transcript: it keeps the tool calls with their inputs and outputs, and the final message. It passes its whole process environment to Claude Code, so the clean environment and temporary config folder are still mine to set up. It sends usage telemetry by default, which I'd have to turn off. It's one more dependency (about 350 packages) to pin and follow.
  - Tried on 2026-12-09 (2 sessions, S1 `clear-lowercase`, outside the repo). It worked on my subscription login with `apiKeyRequired: false`, through the same `claude` binary, tool rules and confinement settings as my runner. My S1 scorer ran unchanged as a promptfoo grader, and the run passed with no permission denials. Its debug log showed the temporary config folder in use, no CLAUDE.md, MCP servers, skills or user settings loaded, and no mention of my real config folder. One trap: promptfoo builds the list of available tools from the allow rules, so rules like `Edit(./**)` silently left Claude with read-only tools. The first session failed for that reason, with no error; listing the tools separately with its `tools` option fixed it.
  - Not chosen for M1: my runner already proves isolation from the `init` event and keeps full transcripts for offline re-scoring, and promptfoo would replace only the trial loop and reporting. Whether to add a promptfoo front end to the lab is in the parking lot.
- **Inspect** (a general eval framework; not re-checked for this record). Built for model evals in Python; I'd still write the agent runner, scorers and isolation around it.
- **A thin custom runner.** Chosen. It meets criteria 1 to 4. It stays thin because Claude Code does the agent work, and my code only prepares the fixture, captures the output and scores it.

## Consequences

- Good: scorers are plain functions over a diff and a transcript, tested without a model.
- Good: every trial is kept, so scorers can change after the fact.
- Bad: I own the runner, including following changes to Claude Code's flags and output format.
- Bad: I have to build and prove isolation myself ([0010](0010-eval-isolation.md)).
- Bad: results are in my own format, not one other people already know how to read.
- Exit cost: low. Stories and scorers are separate from the runner. Moving to `claude plugin eval` means writing case files and keeping my statistics on top of its JSON. Moving to promptfoo means a config that calls my scorers as graders, with my statistics run over its export.

## How I check it

- The dry run in CI exercises the loader and every scorer on recorded trials.
- The smoke trial in M0 proves the runner captures a complete trial record.
- At each Claude Code release, I re-read the plugin-eval docs and update this record if the gaps close.

## Advice received

- Change, 2026-12-10: at the M1 close I chose to add promptfoo as a second front end, set up as a team would expect, so others can re-run the stories with a tool they know (card C012, “Run the stories with promptfoo, set up as a team would expect”). The lab stays the record: it alone proves isolation, keeps full transcripts and does the paired statistics.
- Change, 2026-12-22: the promptfoo front end was not built; it was dropped with M2.
- 2026-12-09, a reviewer asked why not promptfoo or Ragas. Ragas scores retrieval-augmented answers with an LLM judge, not repo changes, so it doesn't fit these stories. promptfoo does fit better than the first version of this record said: I had called it built around model API calls, which its Claude Code provider and script providers disprove. I corrected the option above; the decision stands for M1.

## Prediction and result

- Prediction: the runner stays under 300 lines through M2.
- Result, 2026-12-22: missed. The runner, `evals/lab/io/runner.ts`, is 366 lines. M2 never ran, so this is the size today, not at an M2 close. The runner now also handles plugin arms and Codex, which I did not foresee in this prediction. The decision to build my own harness stands.

## Links

[Eval-lab design](../design/eval-lab.md), [0006](0006-evals-run-locally-on-the-subscription.md), [0010](0010-eval-isolation.md). Claude Code plugin evals: code.claude.com/docs/en/plugin-evals.
