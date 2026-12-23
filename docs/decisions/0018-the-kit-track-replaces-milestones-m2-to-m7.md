# 0018. After M1, spikes and a single kit replace milestones M2 to M7

Status: accepted
Date: 2026-12-11 · Revisit when: a habit needs heavier help than an instruction, skill or hook can give · Confidence: medium
Door: two-way

*Reconstructed on 2026-12-22 from the roadmap, the experiments and the git history. That the decision was made is certain (high confidence); the reasoning comes from the spike write-ups and the kit plan, and some of its weighting is my reconstruction.*

## Decision
After M1, I stopped building Aperture milestone by milestone (M2 to M7, each adding modules up the intervention ladder). I ran short spikes (E1 to E4) to learn which habits plain Claude Code already has and which a light piece of help fixes, bundled what measured well into one kit, and turned the planned model re-runs into regression checks on the kit (E5 to E7). This got working help into daily use sooner; the cost is that rungs above skills and hooks were never built or measured, and records that said "revisit when M2 closes" lost their trigger.

## The problem
The milestone plan measured one module at a time, with a full statistical run per milestone. M1 showed that plain Claude Code already does several habits, that a short instruction fixes others, and that a full run per piece would take weeks of eval sessions for help I wanted to use now.

## What mattered
1. Help I can use on real work soon.
2. Evidence for each piece before it ships, at a cost in sessions I accept.
3. Not building machinery the model doesn't need (the lesson from V2).

## Options I considered
- **Do nothing (keep the milestone plan):** the most rigorous per piece, but slow, and built modules a spike would have shown were unneeded.
- **Stop at M1 and ship nothing:** the evidence was too thin for that; several habits clearly gained from help.
- **Spikes, then one kit with regression checks (chosen):** fast and good enough for direction; smaller samples, and the kit is checked as a bundle.

## Consequences
- Good: the kit has been in daily use since 2026-12-11, and each change since has had at least a smoke check.
- Good: plain Claude Code was found to already resume work and stay in scope without help, so no module was built for those.
- Bad: kit checks use small samples (3 trials per item in E7), which rule out help that mostly fails, not small regressions.
- Bad: several kit additions shipped unmeasured (listed in the kit README).
- Bad: decision records 0001, 0003, 0005 and others pointed at M2 to M7 closes; their result lines now say what happened instead.
- Exit cost: low. The milestone plan can resume from M2 with the lab as it is.

## How I check it
Each kit change gets a regression or smoke check in `experiments/`, with its bar written before the run, and the kit README lists what is unmeasured.

## Advice received
None recorded.

## Prediction and result
Prediction: none was written; this record is reconstructed after the fact.
Result, 2026-12-22: the kit's latest checks pass every bar set for them, with the known limits in [E7](../../experiments/E7-kit-v6-smoke/README.md).

## Links
[Roadmap: after M1](../roadmap.md#after-m1), [experiments](../../experiments/README.md), [kit plan](../../experiments/KIT.md), [0001](0001-user-stories-and-the-intervention-ladder.md), [0016](0016-ship-the-kit-as-a-claude-code-plugin.md).
