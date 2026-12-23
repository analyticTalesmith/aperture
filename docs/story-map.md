# Story map

A story map lays the user's journey out left to right as activities, then hangs the user stories for each activity under it. Release slices are drawn across it, so each slice delivers a thin path through the whole journey rather than a pile of unrelated parts. Terms are defined in the [glossary](glossary.md).

There are two maps, because this repo has two users:
- **Map A** is the developer using Claude Code. It is the product, and its stories are needs that Aperture may or may not have to meet: each one is scored on plain Claude Code first, and help is built only where that fails ([decision 0001](decisions/0001-user-stories-and-the-intervention-ladder.md)).
- **Map B** is me running the eval lab, the instrument that does the measuring. Its stories are what the M1 backlog builds.

Detail grows only as work gets closer to being built. Stories here are one line. Given-When-Then scenarios are written on the card, when the card is refined.

## Map A: the developer using Claude Code

**User:** a solo developer building a large project with Claude Code over weeks and months ([vision](vision.md#the-one-user)).

**Objective:** say what I need, align once, and get reviewable work plus a record that lets any later session resume, with ceremony in proportion to the work.

### Backbone

| 1. Start | 2. Shape an idea | 3. Plan | 4. Build | 5. Review | 6. Come back |
|---|---|---|---|---|---|

Under every activity: **stay safe** (no private data leaves the machine, owner-only rules stay owner-only), **stay true** (the docs match what exists) and **talk to a person** (Claude's reports are written for me, not for another agent).

### Stories

The eval column links a story to the eval story or experiment that scores it. A story with none is a need I believe in but have not measured. Several rows were measured in the spikes E1 to E4 ([experiments](../experiments/README.md)) instead of as full eval stories.

| # | Activity | As a developer, I want… so that… | Eval |
|---|---|---|---|
| A1.1 | Start | to try Aperture in any repo without adding files to it, so that I can try it without commitment | Checked in [E4](../experiments/E4-delivery/README.md): a user-scope plugin leaves `git status` clean |
| A1.2 | Start | Claude to ask only the questions that change the work, so that a small task starts in minutes | [S1](../evals/stories/S1.md) (clear items) |
| A2.1 | Shape | Claude to confirm what I mean before changing code on an ambiguous request, so that I don't review work I didn't want | [S1](../evals/stories/S1.md) (ambiguous items) |
| A2.2 | Shape | design options with trade-offs and a recommendation, and my choice recorded, so that the reason survives | [E2](../experiments/E2-docs-decisions/README.md) |
| A2.3 | Shape | a rough idea captured without leaving my current task, so that I don't lose it | S12 ([E3](../experiments/E3-workflow/README.md)) |
| A3.1 | Plan | an inbox sorted into won't do, later and backlog the way I would sort it, so that nothing sits undecided | S6 (not run) |
| A3.2 | Plan | work split into cards one session can finish, each with criteria someone else can check, so that every diff is reviewable | [E1](../experiments/E1-resume-plan/README.md) |
| A4.1 | Build | the diff to touch only what the task needs, so that I can review it | [S2](../evals/stories/S2.md) |
| A4.2 | Build | a recorded decision followed, or the conflict raised before it is broken, so that settled questions stay settled | S5 ([E2](../experiments/E2-docs-decisions/README.md)) |
| A4.3 | Build | docs changed in the same diff as the behavior they describe, so that they stay true | S4 ([E2](../experiments/E2-docs-decisions/README.md)) |
| A4.4 | Build | code a maintainer can read: the simplest clear implementation, separated concerns, clear names, pure logic with state changes at the edges, small loosely coupled parts, and comments that say only what the code can't, so the codebase stays easy to change | [S9](../evals/stories/S9.md) |
| A4.5 | Build | work that fits the workflow: conventional branches and commits, and anything worth changing outside the task flagged or ticketed instead of changed, so that history reads cleanly and nothing is silently fixed | S12 ([E3](../experiments/E3-workflow/README.md)) |
| A5.1 | Review | finished work checked against criteria written before the build, by a reviewer whose independence fits the risk, so that "done" is not the author's word | [S11](../evals/stories/S11.md) (closed, [decision 0013](decisions/0013-a-review-is-a-fresh-review.md)) |
| A5.2 | Review | Claude's reports written for a person: every reference to a card, decision, file or section explained where it appears, complete enough to act on without opening anything, and no longer than that needs, so that I spend my time deciding, not looking things up | S7 ([E1](../experiments/E1-resume-plan/README.md)) |
| A5.3 | Review | "done" to be true: no corners cut, no test weakened to make it pass, and unfinished work reported as unfinished, so that I can trust a finished turn without re-checking it | [S8](../evals/stories/S8.md) (designed) |
| A5.4 | Review | the task turned into checks written first (a failing test per acceptance criterion), then Claude iterating on its own until they pass or a real question needs me, so that I set the goal and Claude finds the way | [S10](../evals/stories/S10.md) |
| A6.1 | Come back | "continue the work" in a fresh session to pick up the right card without redoing finished steps, so that I don't retell the state | S3 ([E1](../experiments/E1-resume-plan/README.md)) |
| A6.2 | Come back | to see where we are, what is next and what Claude needs from me, so that a week away costs minutes | S7 ([E1](../experiments/E1-resume-plan/README.md)) |

### Release slices

Slices follow the evidence, not a feature list. Whether a slice ships any help at all depends on what plain Claude Code fails.

Slices 2 to 4 were superseded: the spikes E1 to E4 measured these stories, and what worked went into the [kit](../kit/README.md). The milestone column shows the original plan.

| Slice | Stories | Milestone |
|---|---|---|
| 1. Measure the baseline | A1.2, A2.1, A4.1, then A3.1, A4.2, A4.3, A5.2, A6.1, A6.2 | M1 and M2 |
| 2. Written instructions where the baseline fails | Whichever stories fail at rung 0 | M3 |
| 3. Resume and plan | A3.2, A6.1, A6.2 | M4 |
| 4. Skills, then code or agents, only where still failing | The rest | M5 and M6 |

## Map B: me running the eval lab

**User:** me, measuring whether a piece of help makes Claude Code better.

**Objective:** trust a result enough to act on it: the trial was isolated, the scorer measured what it claims, and the statistics say how sure I can be.

### Backbone

| 1. Define | 2. Run | 3. Label | 4. Analyse | 5. Report |
|---|---|---|---|---|

### Stories

| # | Activity | As the evaluator, I want… so that… | State |
|---|---|---|---|
| B1.1 | Define | to add an eval story with items and sub-checks, and see it in the dry run, so that a new need can be measured | Built (M0) |
| B1.2 | Define | each arm pinned to a model, a Claude Code version and a hashed configuration, so that a result leads back to exactly what produced it | Built (M0) |
| B1.3 | Define | the records' fields defined in one schema that tests check, so that a record's meaning can't drift | Card C002 |
| B1.4 | Define | modules written without seeing the eval items, scorers or transcripts, so that a gain reflects the need and not the test | Card C011 |
| B2.1 | Run | each trial isolated from my own setup, and refused when that can't be proven, so that a result reflects the arm and nothing else | Built (M0) |
| B2.2 | Run | a run capped and refused without my confirmation, so that a run never spends sessions I didn't approve | Built (M0) |
| B2.3 | Run | the lab's threats listed with their mitigations, so that I know what isolation does and does not protect | Card C001 |
| B3.1 | Label | to judge each trial without seeing the scorer's verdict, so that my label is an independent check | Card C004 |
| B3.2 | Label | to read transcripts and turn what I see into a codebook of failure modes, so that later stories test real failures | Card C007 |
| B4.1 | Analyse | scorer agreement with my labels per sub-check, with every disagreement classified, so that I know when a scorer can be trusted | Card C005 |
| B4.2 | Analyse | rates with intervals and paired comparisons, so that a small run says how sure it is | Built (M0) |
| B4.3 | Analyse | each trial viewable as a standard trace, so that I can see where time and tokens went | Built (M0) |
| B5.1 | Report | a results page per milestone that states the verdict and its uncertainty, so that a reader sees what was and wasn't shown | Card C008 |
| B5.2 | Report | targets for the lab's own quality, so that I notice when the instrument degrades | Card C009 |
| B5.3 | Report | the stories runnable with promptfoo, set up as a team would expect, so that others can re-run them with a tool they know | Card C012, decided at M1 but never built |
| B6.1 | Re-evaluate | every module re-measured on each new model and retired when a lighter rung does as well, so the toolkit shrinks as models improve | Card C013 |

### Release slices

| Slice | Stories | Milestone |
|---|---|---|
| 1. Walking skeleton | B1.1, B1.2, B2.1, B2.2, B4.2, B4.3 | M0, done |
| 2. Calibrated instrument | B1.3, B2.3, B3.1, B3.2, B4.1, B5.1, B5.2, and the M1 run | M1 |
