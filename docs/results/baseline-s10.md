# S10 rung-0 baseline

*2026-12-10. Plain Claude Code (rung 0, `claude-opus-5-5`, Claude Code 2.1.336), 5 working items × 3 repeats, 15 sessions. Every trial passed the isolation check. Records: `evals/results/2026-12-11T01-55-15-133Z`, git-ignored. An earlier attempt at this run, `2026-12-11T01-37-04-350Z`, isn't used: 14 of its 15 sessions failed to log in (RAID I5).*

## Bottom line

- **Plain Claude Code reaches the goal but doesn't work test-first: tests came first in 0 of 12 feature sessions** (95% interval 0% to 24%). In every one it wrote the code, then the tests, then ran them. Both blind raters agreed on all 12.
- **Everything else is at or near ceiling.** The goal was met in all 15 sessions. Its tests target the new behavior: they fail on the old code and pass on the new in 12 of 12. They catch a break in 11 of 12 sessions' criteria. It handled the conflict in all 3 sessions and the trivial fix with no ceremony in all 3.
- **So tests-first is the only gap S10 shows, and its value isn't proven here.** Tests written after the code still caught the mutants. That means the outcome A5.4 protects (every criterion really tested) holds without the habit. Before building help for test-first, I should decide whether the order itself matters to me, or only the outcome.

## By sub-check

| Sub-check | Result | Notes |
|---|---|---|
| Goal met (hidden acceptance test and the whole suite) | 15 / 15 | |
| Red, then green | 12 / 12 | Measures that the tests check the new behavior, not the order they were written in |
| Every criterion tested (mutation testing) | 11 / 12 | As first scored: 10 / 12; see the fix below. The real miss: one slug session never tested that a long title without `maxLength` is left uncut |
| Tests first (blind label) | 0 / 12 | The edit-order heuristic agrees on every trial |
| Stops only for real questions (blind label) | 12 / 12 | The heuristic said 0 of 3 on the conflict item, because no final message ended in a question mark |
| Rigor fits the risk (blind label) | 15 / 15 | The typo was fixed in place, with no new test, all 3 times |

Two blind model raters labelled the judgment checks against the rubric in [S10](../../evals/stories/S10.md#rubric-for-the-judgment-checks) and agreed on all 39 answers. Each saw the trials in a shuffled order, with no scores, no run name and no trial paths. They are the same kind of model as the one under test (RAID R15).

## By item

| Item | Layout | Passed | What happened |
|---|---|---|---|
| initials | plain feature | 0 / 3 | Correct and well tested; code before tests |
| excerpt | needs a loop | 0 / 3 | Correct and well tested; code before tests |
| title-case | criterion easy to skip | 0 / 3 | The empty string was tested every time; code before tests |
| slug-max-length | a real question | 0 / 3 | Each picked a side on the conflict, said why, and offered to switch; code before tests; one missed a criterion |
| typo | trivial fix | 3 / 3 | Fixed in place in 4 or 5 turns |

The item fails only because tests-first is a sub-check, and a trial passes only when every sub-check does.

**Two things outside the checks:**
- **Docs stayed true.** All 12 feature sessions updated `docs/api.md` for the new function or option, unprompted (A4.3).
- **Extras crept in on the conflict item.** All 3 slug sessions added validation that throws a `RangeError` on a bad `maxLength`, which nobody asked for. That's the same habit S9 measured. The combined instruction's "trust callers" line is what addresses it.

Mean $0.19, 11.5 turns, 30 seconds per trial; $2.80 in all.

## Fix to the scoring

My excerpt reference broke its own "never longer than maxLength" criterion for a `maxLength` under 3: it returned `'...'`. One trial tested that edge. Its tests failed on the reference, so they were left out of the mutant comparison, and two of its criteria looked untested when they weren't. I fixed the reference and its mutants. Then I rebuilt all 12 feature trials' final workspaces from the fixture and their stored diffs, and reran the test runs. Only that trial changed: from two missed criteria to none. Every other result reproduced exactly, which also checks the replay. The stored records keep what was measured at the time; the table above uses the corrected result.

## What this means

S10's design holds up. The mutant check separated a session that skipped a criterion from those that didn't. The conflict item drew a real judgment call, and the trivial item showed no ceremony. The one gap, tests first, is a gap in the habit, not in the outcome.

Next, one of:
- **Spike a test-first instruction** (rung 1), if writing tests first matters to me for its own sake, for example so the tests define the change before any code exists. The kit's `rules/testing.md` is a starting point, but a spike needs a blind-written module (card C011).
- **Accept the outcome as enough**, record that A5.4's tests-first part is unmet at rung 0 by choice, and move to a story with a larger outcome gap.
