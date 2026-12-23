# 0006. Run evals locally on my subscription; CI never spends model calls

Status: accepted
Date: 2026-12-08 · Revisit when: M1 closes, with the sessions-per-task figures · Confidence: high
Door: two-way

## Decision

Eval runs use my Claude subscription, started by hand on my machine, with a session cap per run. CI does only the work that spends nothing: types, lint, tests, the docs check and a dry run that scores recorded trials. A subscription login is personal and doesn't belong in a CI secret. The cost is that results depend on me running them, and a run draws on the same limits as my own work.

## The problem

Each trial is a full Claude Code session. I have a subscription, not an API budget. Subscription usage is shared with my daily work, so a large run can throttle me. CI on a public repo runs on code anyone can propose, so putting a login there is a risk I don't need.

## What mattered

1. No personal credential in CI.
2. Eval runs never surprise me with how much usage they take.
3. CI still proves the lab works on every change.

## Options I considered

- **Do nothing:** run evals whenever, with no cap. Rejected: one mistaken loop could use a week of limits.
- **API key in CI, evals on every pull request.** Pro: automatic. Con: a dollar cost I don't have a budget for, and a secret in CI.
- **Local runs on the subscription, with a cap and a dry run; CI spends nothing.** Chosen.

## Consequences

- Good: no credential leaves my machine.
- Good: the dry run prints the session count before anything starts, and a run over the cap refuses.
- Good: cost is still reported, as an API-equivalent shadow cost at dated list prices, clearly labelled.
- Bad: results aren't produced automatically, so they can go stale. Each results page names the model and Claude Code version it ran on.
- Bad: I need to confirm that scripted headless use of a subscription is within its terms (RAID A1).
- Exit cost: low. The runner calls the same CLI either way.

## How I check it

- The CI workflow has no step that runs `claude`, and no secrets. A reviewer can see that in one file.
- The runner refuses without `--confirm`, and refuses when the planned sessions exceed the cap. Both are tested.

## Advice received

None yet.

## Prediction and result

- Prediction: M1 uses 40 sessions or fewer, and I notice no throttling of my own work during it.
- Result, 2026-12-22: partly met. M1 ran 45 sessions in two runs, 36 and 9, so each run was under 40 but the total was over ([M1](../results/m1.md)). The M1 results record no throttling, and I recorded no separate observation of my own work being slowed. I still run evals on the subscription.

## Links

[0005](0005-build-a-thin-eval-harness.md), RAID, [roadmap](../roadmap.md).
