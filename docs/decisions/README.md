# Decision records

One record per significant decision: what I chose, the options I weighed, what it costs, and how I check it still holds. A future reader, including me, can then see why the system is the way it is, and can tell when a reason no longer applies.

When to write one, the anti-patterns to avoid and the review checklist are in the [architecture guide](../architecture/README.md#decision-records).

## Index

| # | Decision | Status | Door |
|---|---|---|---|
| [0001](0001-user-stories-and-the-intervention-ladder.md) | Build from user stories that climb an intervention ladder | Accepted | One-way |
| [0002](0002-built-for-one-user-first.md) | Build for one user first, with local cards behind a board interface | Accepted | Two-way |
| [0003](0003-one-home-per-kind-of-state.md) | Give each kind of state one home, and keep no decision ledger | Accepted | Two-way |
| [0004](0004-trial-first-public-safe-from-commit-one.md) | Trial privately first, but keep the history public-safe from the first commit | Accepted | Two-way |
| [0005](0005-build-a-thin-eval-harness.md) | Build a thin eval harness instead of adopting `claude plugin eval` | Accepted | Two-way |
| [0006](0006-evals-run-locally-on-the-subscription.md) | Run evals locally on my subscription; CI never spends model calls | Accepted | Two-way |
| [0007](0007-test-shape.md) | Shape the tests as a trophy, with a stated reason for every kept test | Accepted | Two-way |
| [0008](0008-diagram-notation.md) | Draw C4 diagrams as Mermaid flowcharts with a key table | Accepted | Two-way |
| [0009](0009-statistics-for-small-eval-runs.md) | Fix the statistics before any eval runs | Superseded by 0014 | One-way |
| [0010](0010-eval-isolation.md) | Isolate every trial, and refuse a trial that can't prove it | Accepted | Two-way |
| [0011](0011-arm-hashes-and-otel-traces.md) | Hash every arm, and keep every trial as an OpenTelemetry trace | Accepted | Two-way |
| [0012](0012-build-help-blind-to-the-eval.md) | Build help blind to the eval | Accepted | One-way |
| [0013](0013-a-review-is-a-fresh-review.md) | When a change gets a review, it's a fresh review | Accepted | Two-way |
| [0014](0014-compare-arms-per-item.md) | Compare arms per item, so repeats aren't counted as independent evidence | Accepted | One-way |
| [0015](0015-keep-the-lab-pure-in-four-layers.md) | Keep the eval lab's scoring and statistics pure, in four layers (reconstructed) | Accepted | Two-way |
| [0016](0016-ship-the-kit-as-a-claude-code-plugin.md) | Ship the kit as a Claude Code plugin, with its core injected by hooks (reconstructed) | Accepted | Two-way |
| [0017](0017-support-codex-by-translating-the-plugin.md) | Support Codex by translating the Claude plugin at install time (reconstructed) | Accepted | Two-way |
| [0018](0018-the-kit-track-replaces-milestones-m2-to-m7.md) | After M1, spikes and a single kit replace milestones M2 to M7 (reconstructed) | Accepted | Two-way |

## Template

Status values: proposed, accepted, confirmed, re-evaluate, superseded by NNNN, rejected, deprecated. In an accepted record the Decision section is never edited; a changed decision gets a new record that supersedes the old one. Evidence may be added afterwards, dated: the Result line, entries under Advice received, and corrections of fact in the options, each saying what was wrong. Git keeps the before and after, so the record stays one readable page instead of a thread of amendments.

```markdown
# NNNN. <the decision, as a short phrase>

Status: accepted
Date: YYYY-MM-DD · Revisit when: <date or trigger> · Confidence: high | medium | low
Door: one-way | two-way

## Decision
Two or three plain sentences: what I decided, why, and what it costs.

## The problem
The facts and forces that made a decision necessary, without arguing for an answer.

## What mattered
The criteria, ranked when they conflict.

## Options I considered
Always "do nothing", plus at least one other real option. For each: its main pro and con, and why I took it or didn't.

## Consequences
- Good: ...
- Bad: ...  (never empty)
- Exit cost: what switching away would take, how likely that is, and whether I accept the lock-in.

## How I check it
The test, CI check or eval that shows the decision still holds.

## Advice received
Who, when, the gist, and what I did with it. "None yet" is allowed.

## Prediction and result
Prediction: written and merged before the evidence exists.
Result: added afterwards, with a link to the run.

## Links
Related records, diagrams, stories.
```

**Door** says whether a decision is cheap to reverse. A two-way door can be decided quickly and changed later. A one-way door gets the full trade-off analysis, because walking back through it is expensive.

**Prediction and result** is my addition to the usual template. Writing the prediction down before the evidence exists, and letting git date it, keeps me honest about whether I expected the result.
