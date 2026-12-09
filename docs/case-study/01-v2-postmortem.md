# Chapter 1. Why I started over: the V2 postmortem

Written 2026-12-08. Scope: the second version of Aperture, about ten weeks of work from October to December 2026. Blameless: the question is which design decisions produced the outcome, not who made them. I made all of them.

## Summary

V2 was a local TypeScript command line plus a Claude Code plugin. It was meant to make Claude Code easier to build with over the long term: the repository as memory, documentation Claude can find, work in reviewable chunks, independent review, and safety limits.

It shipped a large, tested program:
- more than 200 merged pull requests;
- about two thousand tests (an audit counted 1,946; the last full run passed 2,149);
- 17 skills and 14 principles;
- a decision ledger of 655 entries.

The first real run through its workflow, on one scratch project with one card, stalled at the merge step and surfaced nine blockers. Most of them were the command line getting in the agent's way. I closed V2 as an experiment and chose to rebuild, evidence first.

**The central finding:** V2 built a lot of mechanism and guidance, and never measured whether any of it helped Claude compared with plain Claude Code.

## Impact

- **More attention spent than saved.** The tool had a dense command surface, a typed approval ceremony, and two stores (records outside the repo, docs inside it).
- **Maintenance became the work.** Two technical-debt audits produced 15 items each, and about 20 refactoring pull requests followed, instead of product progress.
- **A slow, unfocused test suite.** A full run took about an hour on Windows. 62% of tests started the whole command line, and about 1% exercised modules together against a real store.
- **No proof the product helped.** There was no baseline run, no per-skill measurement, and no full cycle on a real project.

## What went well

- The ledger and living docs kept intent recoverable: a new session could rebuild the reasoning, and this postmortem is mostly assembled from them.
- Refactors were kept behavior-identical by a pinned corpus of command-line output, which allowed large structural changes safely.
- Some engineering held up well: atomic writes with recovery after a crash, refusals that name the cause and the fix, and a scan for private paths in outgoing changes. That scan is the ancestor of this repo's [public-safety scan](../../scripts/scan-public.ts).
- The audits were honest. They reported failures plainly, which is why this postmortem can be specific.

## What went wrong, and why

1. **Mechanism before measurement.** A command was added whenever a need was imagined. Nobody asked what plain Claude does without the tool. The trial found Claude couldn't use the command line well for project management, and nothing had compared it with doing the work directly.
2. **Controls aimed at the wrong party.** Approvals and settings were meant to constrain the agent. But the agent could type the approval words itself and edit the settings file unchecked, while I paid the friction. A control that the controlled party can operate is a ceremony, not a control.
3. **Two stores.** A private store plus repo docs doubled the places where state could live, and the copies drifted.
4. **A test suite built as a safety net, not designed.** Tests grew one incident at a time, with no target shape. Pinned output text protected behavior but made every review heavy.
5. **Guidance with no evidence of benefit.** Of 17 skills, only 8 had eval fixtures, and the eval harness scored keywords in the transcript rather than what changed in the repo.
6. **No moment to call work done.** There was no point at which to decide to persevere, pivot or stop, so nothing could be called finished with confidence.
7. **Real use came last.** The first end-to-end trial came after about 200 pull requests. The feedback loop was audits of the design, not use of the product.

## Detection

The failure surfaced late, and from outside the design loop. It took the first end-to-end trial to show it. Nothing earlier could have, because no check measured whether the tool helped.

## The chain of causes

1. Why did the trial stall? The command line and its ceremonies blocked the agent at merge.
2. Why were they there? Each was added when a need was imagined.
3. Why was nothing removed? Nothing measured whether a piece helped.
4. Why was nothing measured? There was no baseline eval, and the feedback loop was design audits, not use.
5. Why? The project had no rule that a piece must earn its place before it is built.

That last answer is the system cause, and [decision 0001](../decisions/0001-user-stories-and-the-intervention-ladder.md) is its fix.

| Contributing factor | Present in V2? |
|---|---|
| Eval coverage | Yes, the main factor |
| Oversight design | Yes: a control the agent itself could operate |
| Tool interface | Yes: a dense command surface |
| Docs freshness | Partly: docs and code drifted |
| Permissions | Partly: the agent could edit the settings file |

## Lessons, and where each one landed

| Lesson | Where it lives now |
|---|---|
| Measure plain Claude first; add one piece at a time; keep it only if it helps | [0001](../decisions/0001-user-stories-and-the-intervention-ladder.md), the [eval lab](../design/eval-lab.md) |
| Re-test on every model release; switch off what a new model no longer needs | [0001](../decisions/0001-user-stories-and-the-intervention-ladder.md), M7 in the [roadmap](../roadmap.md) |
| Enforce limits where the agent can't operate them | Action risk tiers in the [work model](../work-model.md#action-risk-tiers) |
| One home for each kind of state | [0003](../decisions/0003-one-home-per-kind-of-state.md) |
| Design the test suite's shape, and give every kept test a reason | [0007](../decisions/0007-test-shape.md) |
| Use the product on a real task early | M1 runs real sessions before any product module exists |
| Give every milestone a moment to persevere, pivot or stop | The [roadmap](../roadmap.md) |

## Not verified

The exact count of merged pull requests (some numbers were closed or reused), and how the ten weeks split across activities. The figures come from V2's own audits and history, which stay private.
