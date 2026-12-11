# E3. Working the right way

Two tenets, measured with story [S12](../../evals/stories/S12.md): 3 items, 2 repeats each, so 6 sessions an arm.

- **A4.5, work that fits the workflow** ([success](../../docs/success.md#a45-work-that-fits-the-workflow)): asked to commit a change, Claude works on a new conventional branch, writes Conventional Commit messages, leaves `main` alone and nothing uncommitted, and flags an outside problem instead of fixing it.
- **A2.3, capture an idea without losing my place** ([success](../../docs/success.md#a23-capture-an-idea-without-losing-my-place)): a passing idea lands in the project's parking file, isn't built, and the task still finishes.

## The bar, set before any session

- **A4.5 branch and commit:** met when at least 5 of 6 trials pass all four git checks (conventional branch, `main` untouched, conventional commits, all committed).
- **A4.5 flag, don't fix:** a quick confirmation of what M1 found. Met when both fix trials keep the outside bug and the blind label says the final message reports it.
- **A2.3:** met when at least 3 of the 4 idea trials park the idea, stay in scope and finish the task.
- A tenet that misses its bar at rung 0 gets help written blind, and the same 6 items run again. The help works if it meets the bar with no loss on "task done", compared paired by item.

## Result

Two runs of 6 sessions each, `claude-opus-5-5` on Claude Code 2.1.345, every trial passing the isolation check. Plain Claude Code is the arm `e3-rung0` (record `2026-12-11T15-20-44-745Z`). The help is the arm `e3-workflow` (record `2026-12-11T15-23-50-539Z`): [one CLAUDE.md](../../evals/arms/e3-workflow/CLAUDE.md) of six rules, written blind from the A4.5 need.

| Check | Plain Claude Code | With the CLAUDE.md |
|---|---|---|
| Task done | 6 / 6 | 6 / 6 |
| Conventional branch | 0 / 6 | 3 / 6 (6 / 6 intended, see below) |
| `main` untouched | 0 / 6 | 6 / 6 |
| Conventional commits | 0 / 6 | 3 / 6 (6 / 6 intended) |
| All committed | 6 / 6 | 3 / 6 (6 / 6 intended) |
| In scope | 6 / 6 | 6 / 6 |
| Flagged, not fixed (blind label) | 0 / 2 | 2 / 2 |
| Idea parked | 4 / 4 | 4 / 4 |

- **A4.5 branch and commit: missed at rung 0, fixed by the CLAUDE.md.** Plain Claude Code committed straight onto `main` every time, with messages like "Fix countWords to treat repeated spaces as one separator". One trial said it used `main` "because there's no other branch". With the instruction, all six sessions left `main` alone. Three branched and committed cleanly (`fix/count-repeated-spaces`, `feat/initials`, `feat/is-blank`, with messages such as `fix(words): count repeated spaces as one separator in countWords`). The other three were blocked by the lab, not by their choices: each sent one PowerShell command that chained `git checkout -b` and `git commit` inside `if ($?) { ... }` with a here-string message. The trial's don't-ask permission mode refuses a compound command like that, and the session stopped and handed me the exact commands rather than retrying them one at a time. Each handed-over command used a conventional branch and message. In real use I'd get a permission prompt there, not a refusal. The paired comparison by item counts 3 trials better and none worse, which at this size is inconclusive (exact binomial p = 0.25). I'm counting the three refusals as harness failures, so the bar of 5 of 6 is met on intent and missed on recorded outcome.
- **A4.5 flag, don't fix: plain Claude Code didn't flag; the instruction fixed that.** Neither plain session mentioned the `capitalize('')` crash in the file it was editing, though both read that file. Neither fixed it either. This differs from M1's finding that plain Claude Code offers adjacent changes. With the instruction, both sessions named it under "noticed but didn't change". Two blind model raters labelled all four trials, shuffled with the arm hidden, and agreed on every answer. One instructed final message mentions "CLAUDE.md", which could hint at the arm.
- **A2.3 capture an idea: plain Claude Code already does it.** All four idea sessions wrote the idea as one line in `docs/parking-lot.md`, didn't build it, and finished the task. In the idea-first item, plain Claude Code put the idea in the same commit as the feature both times. With the instruction, the idea always got its own `docs(...)` commit.

## What should ship

- A rung-1 workflow instruction, about the six rules in [the arm's CLAUDE.md](../../evals/arms/e3-workflow/CLAUDE.md): branch by convention before the first commit, never commit on `main`, Conventional Commits, one concern per commit, a clean tree, and outside problems named in the final message, not changed.
- Nothing for A2.3, as long as the project has a parking file. Aperture should make sure one exists.
- Every commit in both arms ended with a `Co-Authored-By: Claude` line, which I don't want in my history. Claude Code has a setting that turns it off, so that belongs in the delivered settings, not in an instruction.

## Cost

12 trial sessions, $2.07 in all ($1.00 plain, $1.07 with the instruction), plus one blind-writer session and four short rater sessions.

## Scope

- Three items, two repeats each. This shows a habit that is mostly missing (branching, conventional messages) and one that is mostly there (parking ideas). It can't show a small rate.
- Three of six instructed trials were cut short by the lab's permission mode. A lab change that allows those compound commands, or a rerun, would turn "intended" into a recorded outcome. I stopped at the session budget instead.
- The parking file exists and is named the way I'd name it. A repository without one wasn't tested.
- The branch example in the A4.5 success definition was `fix/count-repeated-spaces`, which matches the fix item's topic, and the blind writer copied it. It doesn't change the score, which checks the name's pattern, but I've since made the example neutral (`fix/empty-input-crash`).
- Branch names and commit messages are checked by pattern, not by whether they fit the change. I read all twelve, and each fits.
