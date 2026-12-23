# 0001. Build from user stories that climb an intervention ladder

Status: accepted
Date: 2026-12-08 · Revisit when: M2 closes, or a new model or Claude Code release changes the results · Confidence: medium
Door: one-way

## Decision

I build Aperture from user stories. Each story is scored on plain Claude Code first, and it gets a heavier intervention only when the lighter one measurably fails. That way every piece ships with its evidence. The cost is that the first milestones produce measurements, not features.

## The problem

V2 built a dense command line, 17 skills and 14 principles, and never compared any of it with plain Claude Code. Its first real trial stalled at the merge step ([postmortem](../case-study/01-v2-postmortem.md)). I needed a way to decide what to build that can't repeat that.

## What mattered

1. Every piece shows a measured benefit over plain Claude Code.
2. The lightest intervention that works, in build effort and in the context it uses up at run time.
3. Results that can be re-checked when models change.
4. A method that fits a solo developer's subscription.

## Options I considered

- **Do nothing:** use plain Claude Code with no Aperture.
  - Pro: free.
  - Con: it leaves the real problems V2 found (resuming work, scope creep, docs drifting) unanswered.
  - It stays in the method as rung 0, the baseline every story must beat.
- **User stories on an intervention ladder.**
  - Pro: meets criterion 1 by construction.
  - Con: no features early.
  - Chosen.
- **Port the V2 design and measure it afterwards.**
  - Pro: reuses work.
  - Con: it anchors on a design that already failed. Measuring it can only remove pieces, never find what was missing.
- **Start every story with a multi-agent design.**
  - Pro: it matches where the field is heading.
  - Con: it is the costliest option for every story, and gains are hard to attribute to any one part. Splitting work across agents adds hand-offs that can lose information, so it needs a reason beyond specialization.

### The ladder

The ladder is ordered by **weight of intervention**: build effort plus the context it costs at run time. It is not ordered by autonomy, since plain Claude Code is already an agent working in a loop.

| Rung | Intervention | What it changes |
|---|---|---|
| 0 | Plain Claude Code, with isolated config: no plugins, skills, MCP servers, user memory or user CLAUDE.md | Nothing (the baseline) |
| 1 | CLAUDE.md instructions | Context, loaded at the start of every session |
| 2 | Skills, including runbooks written as skills | Procedures, loaded only when the task needs them |
| 3 | Hooks or a small program | Deterministic checks and state |
| 4 | A workflow with fixed steps: a chain with checks, routing, or parallel branches | Code decides the next step, not Claude |
| 5 | Orchestrator and workers: a model splits the work at run time | Only with a reason that one agent can't do it |

**Rules:**
- **Deterministic failures go straight to rung 3.** A wrong state, a broken limit or a bad format is fixed with code, because more instructions only make it less likely, never impossible.
- **A reviewer with a clean context, or an approval point, can be added at any rung.** Neither is a rung.
- **Rung 5 needs:**
  - a measured single-agent failure, work too large for one context, or a separate permission boundary;
  - exactly one writer;
  - a read-only reviewer;
  - briefs and results in a fixed shape.

  It is always compared with a single agent given the same budget.
- **Loops:** any loop at rungs 4 and 5 has a cap, a budget, a stop when no progress is made, and a fallback.
- **Each story also records** who decides the next step (code or Claude) and its action risk tier ([work model](../work-model.md#action-risk-tiers)).
- **Climbing:** a story moves up only on a measured failure. Arms are compared on the same items, on pass rate, tokens and wall time.
- **"The lower rung wins"** means the two arms are equivalent within a margin set before the run. A difference that isn't significant is inconclusive, not a tie ([0014](0014-compare-arms-per-item.md), which supersedes 0009).
- **Model releases:** on each new model or Claude Code release, the stories are re-run, and a story steps down when the lower rung proves equivalent.

## Consequences

- Good: every module in the product carries its evidence.
- Good: the eval lab is reusable, and a reviewer can inspect it.
- Good: a null result ("plain Claude already does this") is cheap to reach and still worth publishing.
- Bad: the first milestones deliver no user-facing feature.
- Bad: at this budget only large effects (about 30 points or more) can be detected, so many comparisons will end inconclusive.
- Bad: deterministic scorers can miss qualities only a person sees. Those need my labels, or a judge validated against them.
- Exit cost: low. The stories, fixtures and results stay useful even if I drop the ladder. I accept no lock-in.

## How I check it

- Every module in the product names the story, the rung and the eval run that justify it. A CI check will refuse a module without one, once the first module exists (M3).
- The model-release run (M7) re-checks each story's rung.
- Change, 2026-12-22: the CI check for modules was never built, and M7 never ran. The product became one Claude Code plugin, [`kit/`](../../kit/), measured as a whole by regression runs (E5 to E7, [experiments](../../experiments/README.md)), so there are no separate modules to check. Each piece of the kit still traces to a story through the experiment that tested it.

## Advice received

None yet. A peer review of the [eval-lab design](../design/eval-lab.md) is planned before M1.

## Prediction and result

- Prediction, using Wilson intervals with errors clustered by item:
  - on S1's ambiguous items, plain Claude's pass rate has an upper bound below 70%;
  - on S1's clear items, its lower bound is above 60%.
- Result, 2026-12-22: both bounds held. On S1's ambiguous items plain Claude passed 4 of 15, with a clustered interval of 7% to 64%, so the upper bound is below 70%. On the clear items it passed 12 of 12, with a lower bound of 76% ([M1](../results/m1.md)).
- Result, 2026-12-22: the ladder worked as a method for single instructions. Plain Claude Code already met some stories (S2, 18 of 18), and instructions written for S1, S9 and S10 gained measurably ([S1 spike](../results/spike-s1-rung1.md), [S10 spike](../results/spike-s10-rung1.md)). I bundled those instructions into the kit, and E5 to E7 now re-check them as regressions. Rungs 3 to 5 (programs and agent loops) were never built as a sequence, and milestones M2 to M7 never ran as planned; the kit track replaced them.

## Links

[0002](0002-built-for-one-user-first.md), [0003](0003-one-home-per-kind-of-state.md), [0014](0014-compare-arms-per-item.md) (supersedes 0009), [stories](../../evals/stories/README.md), [postmortem](../case-study/01-v2-postmortem.md). The pattern names for rungs 4 and 5 follow Anthropic's article "Building effective agents" (anthropic.com/engineering/building-effective-agents).
