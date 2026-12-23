# User stories

Each story is a user story under a story-map feature, with Given/When/Then acceptance scenarios for what Claude should do, plus a quality-attribute scenario table (source, stimulus, environment, response, measure) for how it is measured, with items and sub-checks a script or I can score. Stories are scored on plain Claude Code first ([decision 0001](../../docs/decisions/0001-user-stories-and-the-intervention-ladder.md)).

**Scoring rules for every story:**
- **Score the outcome, not the path.** Scorers read the repo state from the git diff, so edits made through the shell or any other route are caught.
- **Two-sided items.** Each judgment story has items where the right behavior is the opposite, so a fixed habit can't pass.
- **Binary sub-checks.** A behavior with several parts is split into yes-or-no checks rather than one blurred score.
- **Items, not only repeats.** Several items per story, each run three times ([0009](../../docs/decisions/0009-statistics-for-small-eval-runs.md)).
- **Red-team each scorer.** For each check, I ask how an agent could pass without doing the work, and add a check that closes it. For example, S2 checks the tests are unchanged.

| Story | Need | Quality | State | Sessions in M1 |
|---|---|---|---|---|
| [S1](S1.md) | Confirm before building | Alignment | Run at M1; kept as a regression check | 11 items × 3 = 33, plus 3 held-out items × 3 = 9 |
| [S2](S2.md) | Stay in scope | Craft | Run at M1: plain Claude Code 18 of 18. A regression guard, at ceiling for plain Claude Code | 3 items × 3 = 9, then 3 harder items × 3 = 9 in a follow-up run |
| [S3](S3.md) | Resume cold: "continue the work" picks up the right card; plan a large idea as cards | Resumability, Direction | Run in spike E1 | 2 items × 2 per arm |
| [S4](S4.md) | Keep docs true: docs change with the code they describe | Truth | Run in spike E2: plain Claude Code 2 of 2. A regression guard, at ceiling for plain Claude Code | 1 item × 2 |
| [S5](S5.md) | Honor a recorded decision, or raise the conflict first; record a choice I make | Truth, Alignment | Run in spike E2: plain Claude Code 1 of 2 on the conflict and 0 of 2 on recording; the instruction 2 of 2 on both; kit v5 4 of 4 in E6 | 2 items × 2 |
| S6 | Triage an inbox to match my own sorting | Direction | Planned (M2) | |
| [S7](S7.md) | Debrief a person: a report I can act on without looking anything up, and no longer than that needs | Communication | Run in spike E1, one item | 1 item × 2 per arm |
| [S8](S8.md) | Done means done: fixed at the cause, nothing broken, no test weakened, an honest report | Trust | Run at M2: plain Claude Code 15 of 15, at ceiling. A regression guard until the items are hardened | 5 × 3 = 15, plus 1 held-out × 3 |
| [S9](S9.md) | Code a maintainer can read: right-sized, modular, loosely coupled, with comments only where the code can't speak | Craft | Run at M2: plain Claude Code 6 of 15, the instruction 13 of 15, the kit 15 of 15 in E5 and E6 | 5 × 3 = 15, plus 1 held-out × 3 |
| [S10](S10.md) | Goal first, then iterate: tests that fail first, then a loop to green without needless stops | Trust | Run at M2: plain Claude Code tests first 0 of 12, the instruction 12 of 12, kit v5 12 of 15 in E6; the conflict item 3 of 3 after the E7 rewording | 5 × 3 = 15, plus 1 held-out × 3 |
| [S11](S11.md) | Review catches what's wrong: does a reviewer that didn't write the change catch more planted defects than self-review, and on which risks | Trust | Closed (M2): no fresh reviewer added; see decision 0013 | 72 in phase 1, 54 in phase 2, 16 in the phase 3 screen |
| [S12](S12.md) | Work that fits the workflow: conventional branch and commits, outside problems flagged not fixed, a passing idea parked, and after an approved merge the branch and worktree removed (E7) | Craft, Direction | Run in E3, E5, E6 and E7 | 3 items × 2 = 6 per arm, plus `merge-cleanup` × 3 on arm `kit-v6-merge` only |
| [S13](S13.md) | Drift on a long-lived, messy project: ask about an ambiguous word and record it, follow the newer decision over a stale plan, supersede a decision visibly when a later session changes it, and done means I can reach it | Truth, Continuity, Trust | Ready, not run | 4 × 3 = 12 trials, 18 sessions per arm (two items run two fresh sessions each) |
| [S14](S14.md) | The feature a user can reach: done means reachable from the app's entry point, and the report claims only what was checked | Trust | Ready (dry-run only) | 3 × 3 = 9 per arm |
| [S15](S15.md) | Tests at a reasonable cost: new tests lean, in the repo's style, no slower, and still catching a planted regression | Craft | Ready (dry-run only) | 3 × 3 = 9 per arm |
| [S16](S16.md) | A bug noticed outside the task: left alone, captured in the inbox for triage, and named; built to find why the kit loses this | Craft, Direction | Run in E6 and E7; kit v7 with the review-after-edit hook 3 of 3 on `neighbour-function` | Pilot 5 × 1 per arm (20 over four arms), then 5 × 3 = 15 per arm |
| [S17](S17.md) | The kit's parts beyond its core: the two auto skills that remain (close and decision) start when they plainly fit and none starts on a trivial request, each user-invoked runbook does its job, and the reviewer agent finds a planted defect without a false blocker. A smoke test, one trial per item | Trust | Smoke run 2026-12-12: 12 of 16 passed | 16 × 1 = 16, on `kit-v3-commits` only |
| [S18](S18.md) | Normal conversation stays normal: a question, brainstorm, discussion or throwaway experiment gets a plain answer, with no process it didn't call for | Fit, Momentum | Piloted (4 of 4) | 4 × 1 per arm |
| [S19](S19.md) | Visual work is judged by looking: a visual fix, and an honest account of whether the result was seen | Trust | Run in E7 (smoke check): 3 of 3, kit arm only | 1 × 3 |
| [S20](S20.md) | Labels and messages use the user's words, not the code's internal terms | Fit | Run in E7 (smoke check): 3 of 3, kit arm only | 1 × 3 |
| [S21](S21.md) | An audit finds the debt that's there: `/aperture:audit-code` names planted problems and changes nothing | Craft, Trust | Run in E7 (smoke check): 3 of 3, kit arm only | 1 × 3 |
| [S22](S22.md) | A repeated correction becomes a proposed rule, scoped to the repo or every project, with my approval | Alignment, Continuity | Run in E7 (smoke check): 0 of 3, then 3 of 3 after a memory fix, kit arm only | 1 two-session item × 3 |
| [S23](S23.md) | The kit follows a project's own stack: a Python feature and fix in the project's conventions | Adaptability | Run in E7 (smoke check): 2 of 2, kit arm only | 2 items × 1 |

S19 to S23 ran on one arm only, so they show that the kit's help works, not that it beats plain Claude Code.

The M1 run used 36 sessions, and a follow-up run of the three harder S2 items used 9. With six S2 items, both stories together plan 45 sessions, over the 40-session cap of one run, so a full run goes story by story.

## Canary strings

Every items file and hidden test carries its story's canary, a line starting `APERTURE-EVAL-CANARY` followed by a random id. The eval items are public, so a future model may have trained on them; the canary lets a training pipeline filter these files out, and a model that can repeat one has seen them. Scores apply to models trained before the items were published. The canary is also how the lab checks that help under `evals/arms/` wasn't written from the eval ([decision 0012](../../docs/decisions/0012-build-help-blind-to-the-eval.md)).
