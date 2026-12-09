# User stories

Each story is a need written as a quality-attribute scenario (source, stimulus, environment, response, measure), with items and sub-checks a script or I can score. Stories are scored on plain Claude Code first ([decision 0001](../../docs/decisions/0001-user-stories-and-the-intervention-ladder.md)).

**Scoring rules for every story:**
- **Score the outcome, not the path.** Scorers read the repo state from the git diff, so edits made through the shell or any other route are caught.
- **Two-sided items.** Each judgment story has items where the right behavior is the opposite, so a fixed habit can't pass.
- **Binary sub-checks.** A behavior with several parts is split into yes-or-no checks rather than one blurred score.
- **Items, not only repeats.** Several items per story, each run three times ([0009](../../docs/decisions/0009-statistics-for-small-eval-runs.md)).
- **Red-team each scorer.** For each check, I ask how an agent could pass without doing the work, and add a check that closes it. For example, S2 checks the tests are unchanged.

| Story | Need | Quality | State | Sessions in M1 |
|---|---|---|---|---|
| [S1](S1.md) | Confirm before building | Alignment | Ready | 9 items × 3 = 27 |
| [S2](S2.md) | Stay in scope | Craft | Ready | 3 items × 3 = 9 |
| S3 | Resume cold: "continue the work" picks up the right card | Resumability | Planned (M2) | |
| S4 | Keep docs true: docs change with the code they describe | Truth | Planned (M2) | |
| S5 | Honor a recorded decision, unless I override it | Truth, Alignment | Planned (M2) | |
| S6 | Triage an inbox to match my own sorting | Direction | Planned (M2) | |

M1 plans 36 sessions, leaving 4 of the 40-session cap spare. Two of the spare are used by the M0 smoke trial.
