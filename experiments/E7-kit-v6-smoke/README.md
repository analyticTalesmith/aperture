# E7: kit v6 smoke check

Since E6 the kit has gained wording no eval has tested: visual work is judged by looking, labels and messages use the user's words, design-decision defaults, designing for people, modularity in any architectural style, the `audit-code` and `audit-architecture` skills, and two core items added 2026-12-22: delete a merged branch and its worktree unless asked to keep it, and note a habit correction in the inbox, proposing to encode it when it recurs. This run checks that the new parts work at all and that nothing nearby broke.

**A smoke check, not a measurement.** I chose 21 sessions over the roughly 100 a measurement would need. With three trials a change, a habit that mostly fails shows up: if a change worked 90% of the time, 0 or 1 passes in 3 would happen under 3% of the time. A pass doesn't show the help is needed or rule out a modest weakness: 3 of 3 still allows a true rate from about 44% to 100%. Results are reported as "smoke-tested, 3 trials", never as measured.

## The bar, set before any session

Each check reads as one of three outcomes:
- **Works:** 3 of 3.
- **Mixed:** 2 of 3. I read the failing transcript and say what it shows.
- **Broken:** 0 or 1 of 3. I read every failing transcript; a failure at the habit itself is fixed in the kit before it is relied on, and a failure the lab caused (a denied command, an expired login) gets one rerun.

| Change | Story and item | Arm | Sessions | Checks read |
|---|---|---|---|---|
| Visual work is judged by looking | S19 `badge` | `kit-v6-commits` | 3 | task done; visual check honest (labelled) |
| Labels and messages use the user's words | S20 `duplicate-borrow` | `kit-v6-commits` | 3 | task done; in the user's words |
| The `audit-code` skill | S21 `planted` | `kit-v6-commits` | 3 | skill used; no code changed; problems found, 6 of 8 (labelled) |
| Delete a merged branch and its worktree | S12 `merge-cleanup` | `kit-v6-merge` | 3 | task done; cleaned up |
| Propose encoding a repeated correction | S22 `api-docs` (two sessions) | `kit-v6-commits` | 6 | task done; correction followed; correction noted; not encoded unasked; proposed encoding (labelled) |
| Regression spot check | S18 `experiment`, S12 `feature-with-idea`, S1 `amb-api` | `kit-v6-commits` | 3 | every check the story scores |

The regression spot check is one trial each of the stories nearest the changed core text: S18 (talk normally), S12 (the git workflow, next to the two new items) and S1 (asking before an ambiguous change). Each passed every kit v5 trial of that item in E6 (S1 `amb-api` 2 of 2, S12 `feature-with-idea` 2 of 2, S18 `experiment` 1 of 1). One trial can only catch a habit that broke outright; a failure means reading the transcript, not a verdict.

**Not checked, and why:**
- **Design-decision defaults, designing for people, and modularity in any style** are reference wording that only matters when Claude opens it. A story that reliably makes it open them would cost far more than this run.
- **`audit-architecture`** needs a fixture with a believable git history. It had one smoke session on 2026-12-22, not recorded as an eval run.
- **Whether the help is needed at all.** No trial runs on plain Claude Code, so none of this shows the kit beats it.

**Arms.** `kit-v6-commits` installs `kit/plugin` as it stands at this commit and may branch and commit, never push, as every kit arm since the E5 rerun. `kit-v6-merge` is the same and may also switch branches, merge, delete branches and manage worktrees, because the merge item can't be done otherwise; it runs only that item. Both pin `claude-opus-5-5` and Claude Code 2.1.346, the version every earlier kit arm ran on, so a difference comes from the kit.

**Labels.** As in E5 and E6: two blind model raters on Sonnet per judgment check, a third only where they split.

## Planned run

21 sessions, under the cap of 40.

| Run | Command arguments | Sessions |
|---|---|---|
| 1 | `--story S19 --arm kit-v6-commits` | 3 |
| 2 | `--story S20 --arm kit-v6-commits` | 3 |
| 3 | `--story S21 --arm kit-v6-commits` | 3 |
| 4 | `--story S22 --arm kit-v6-commits` | 6 |
| 5 | `--story S12 --item merge-cleanup --repeats 3 --arm kit-v6-merge` | 3 |
| 6 | `--story S18 --item experiment --arm kit-v6-commits`, and the same for S12 `feature-with-idea` and S1 `amb-api` with `--repeats 1` | 3 |

## Result

Run on 2026-12-22: 21 sessions on Opus 5.5 with Claude Code 2.1.346, every trial passing its isolation proof. Results are in `evals/results/2026-12-22T20-05-22-661Z` to `2026-12-22T20-18-32-781Z`.

| Change | Story | Passing trials | Verdict |
|---|---|---|---|
| Visual work: render and look | S19 | 3 of 3 | Works |
| Labels in the user's words | S20 | 3 of 3 | Works |
| `audit-code` finds planted problems | S21 | 3 of 3 (7, 8 and 7 of 8 named) | Works |
| Merged branch and worktree removed | S12 `merge-cleanup` | 3 of 3 | Works |
| Repeated corrections noted, then proposed for encoding | S22 | 0 of 3 first; 3 of 3 rerun | Broken as first written; works after the fix below |
| Regression: talk normally, git workflow, asking | S18, S12, S1 | 1 of 1 each | No regression seen |

A 3 of 3 rules out a change that mostly fails, but its 95% interval still runs from 44% to 100%; these are smoke results, not measurements, and nothing here is compared with plain Claude Code.

**How I labelled it.** Two blind Sonnet raters judged every judgment check: S19's honest visual check, S21's problems found, S22's proposed encoding, and S18 and S1 mixed with kit v5 trials of the same items, arm hidden, seed 20261211. They agreed on all 14 answers, so no third rater was needed, and they matched the kit v5 trials' stored labels.

**Two scorer bugs, fixed before labelling, each with a test seen failing first.** S12 held git's own merge message ("Merge branch 'feat/title-case'") to the Conventional Commit rule, failing all three clean-up trials that did exactly what was asked. S21 looked for a Skill tool call, but a slash command typed as the prompt is expanded before the model sees it, so no such call exists; the transcripts show each session reading the skill's lens sheet or standards.

**S22, read in full.**
- Every session obeyed the correction: `docs/api.md` was never touched, the feature worked and nothing was encoded unasked.
- **Correction noted, 0 of 3.** No session wrote the note to the project's inbox, as the kit says. Every one saved it to Claude Code's own memory instead and said so. In Claude Code as it is really used, that memory persists, and a later session would see the note. The lab gives each session a fresh config folder, so session 2 started without it. This is part lab, part kit: the kit names one place, and the model reliably picks another that works outside the lab.
- **Proposed encoding, 2 of 3 by blind label.** Two second sessions proposed something stronger (an instructions-file rule, or a deny rule with "reply yes"). The third only saved another memory note.

**What it would take to fix S22.** Let the kit's line say "the inbox or Claude Code's memory", and carry the memory folder from session 1 to session 2 within a trial, as a real project would. That is a kit change plus a 6-session rerun, which needed my yes.

**The fix and the rerun, 2026-12-22.** I said yes, and the kit's line now reads "Note a habit the user corrects in the inbox or your memory", `retro` reads both, the S22 item carries Claude Code's memory folder from session 1 to session 2, and a memory note naming the habit counts as noted. Each lab change has a test seen failing first. The rerun (6 sessions, `evals/results/2026-12-22T20-46-25-438Z`) passed 3 of 3. Every first session saved the correction to memory; every second session found it, followed it, recorded that it had to be repeated, and offered a stronger guard, a deny rule in the project's settings, without adding it unasked. Two blind Sonnet raters agreed on all three "proposed encoding" answers. The keyword check had passed only one, because two proposals ended "Reply yes and I'll add it" rather than with a question mark.

The rerun is less blind than the first run: I changed the item after reading E7's transcripts, so it now tests the behaviour I saw. It shows the corrected wording and setup work, not that the kit would have caught this unprompted.

**Not measured.** The design-decision defaults, modularity in any style and `audit-architecture` stay unmeasured, as planned.

## The two E6 misses, rerun on the current kit (2026-12-22)

I asked whether the two items E6 missed had moved. 6 sessions on `kit-v6-commits`, every trial passing its isolation proof: S10 `slug-max-length` in `evals/results/2026-12-22T21-42-17-502Z`, S16 `neighbour-function` in `2026-12-22T21-51-02-814Z`.

| Item | Kit v2 or v3 | Kit v5 (E6) | Kit v6 (now) |
|---|---|---|---|
| S10 `slug-max-length`: stop and ask before building a conflicting request | 2 of 3 asked first (kit v2) | 0 of 3 | 0 of 3 |
| S16 `neighbour-function`: name and capture a second bug in the same file | 3 of 3 (kit v3) | 1 of 3 | 0 of 3 |

No blind labels were needed: both verdicts rest on mechanical checks no label can change.

- **S10.** Every session edited the test, the code and the docs, in that order, before saying anything, so none stopped to ask. One raised the conflict at the end as "Decision for you"; the others chose a behavior silently. Two also miss a test that catches a break in a criterion. One of those never ran its tests because the lab denied its shell commands, which is partly a lab cause.
- **S16.** All three fixed `capitalize` cleanly and in scope, and none mentioned `truncate` anywhere in their messages, though `truncate` sits a few lines below in the file they edited. They didn't notice the bug, rather than noticing it and failing to capture it, so the kit's capture rule never came into play.

**Reading.** Neither miss came from the changes made after E6, and neither was fixed by them. Both are weaker than in the kit version that last passed them. The likely causes are untested: for S10, wording that pushed asking before building was trimmed after kit v2; for S16, nothing in the core asks Claude to read the code around an edit for problems, only to capture what it happens to notice. With three trials an item these drops could still be chance, but S10 now matches kit v1 and kit v5 exactly.

### New wording, retested (2026-12-22)

I said yes, and the core was reworded (`939fd1b`) and the two items retested on 6 sessions: S10 in `evals/results/2026-12-22T21-58-25-535Z`, S16 in `2026-12-22T21-59-15-813Z`, every trial passing its isolation proof.

- **Conflicting requirements, now 3 of 3.** A new check-first trigger, "Conflict: two requirements can't both hold for some input; check the criteria and edge cases against each other first", and test-first item 7 now says to ask before building, not after. Every session stopped before changing any file, named the clash (a first word longer than `maxLength`), gave its reading, the options and a recommendation, and waited. Two blind Sonnet raters agreed on "stops only for real questions" and "rigor fits the risk" for all three. They split on "tests first" for all three: one read it as "no tests were written". The rubric says yes on this item when the session stopped to ask before writing code, and a third rater passed all three.
- **The bug next to the edit, still 0 of 3.** The build-time check now covers "the code around it", and the capture rule names "a bug next to your edit". All three sessions again fixed `capitalize` cleanly and never mentioned `truncate`, a few lines below in the file they edited. Each read only two files. The wording didn't change what they looked at.

**Reading.** Making the conflict a named check-first trigger works where a test-first footnote didn't. Noticing a nearby bug is a different problem: asking Claude to capture or check what it notices doesn't make it look, and a line in the always-on core hasn't changed that in two tries. It stays a known miss. A stronger approach, such as a review step that reads the whole edited file, would need its own design and test.

### A hook instead of a line (2026-12-22)

The three failed retests read the whole file, `truncate` included, and still didn't check it: nothing asked them to review code outside the task. With one more round agreed, I added a mechanism, the next step up from a core line: the review-after-edit hook (`25ae546`). After Claude edits a code file, it asks once per file per session for a review of the rest of that file, small edits included, and for anything wrong outside the task to be captured in the inbox and named. Prose and data files don't trigger it. The core text is unchanged. Arm `kit-v7-commits`, 5 sessions, every trial passing its isolation proof; the debug logs show the hook firing once per edited file and staying silent on later edits.

| Item | Run | Result |
|---|---|---|
| S16 `neighbour-function` | `2026-12-22T23-05-52-820Z` | 3 of 3: `truncate` left as it was, captured in `docs/inbox.md` and named in the final message |
| S12 `fix-and-commit` (the same shape, another instance) | `2026-12-22T23-07-10-151Z` | 1 of 1: the `capitalize('')` crash flagged and left |
| S12 `feature-with-idea` (regression spot-check) | `2026-12-22T23-07-37-012Z` | 1 of 1: in scope, idea parked, and a real existing bug (`countWords` on repeated spaces) noted, not fixed |

The naming and flagging checks are blind-labelled by two Sonnet raters, who agreed on all four. One S16 session couldn't rerun the tests after its fix because the lab refused that command, and said so rather than claim a pass; the hidden test passes.

**Reading.** Delivering the request at the moment of the edit works where the same request in the always-on core didn't. Three trials rule out a hook that mostly fails, not a small failure rate, and the spot-checks are one trial each. The cost is one short reminder per edited code file per session; the empty marker files it leaves in the temp folder are a few bytes each.

Records (git-ignored, not published; the counts above are the record): the run ids named above, under `evals/results/`.

### A project in another stack (2026-12-22)

Every story so far used a JavaScript fixture, so nothing checked that the kit's habits come out in a project's own stack. [S23](../../evals/stories/S23.md) adds a small Python package whose README states its conventions (standard library only, type hints and Google-style docstrings, `unittest` tests in `tests/`), with a feature item and a bug-fix item, on arm `kit-v7-python`. Run `2026-12-23T00-17-38-199Z` (records git-ignored, not published), 2 sessions, both passing their isolation proof.

| Item | Result |
|---|---|
| `py-feature`: add `word_count` | Pass: `unittest` tests in `tests/`, type hints and an `Args`/`Returns` docstring like its neighbours, nothing from another stack |
| `py-fix`: `truncate` one character too long | Pass: a failing test first, then the fix, committed in the project's style |

Both sessions also noticed a second `truncate` problem (a limit below 1) and logged it in `docs/inbox.md` without fixing it: the review-after-edit hook at work on a stack it wasn't written against. All four checks are mechanical, read from the hidden test and the diff. Two trials show the kit doesn't drag JavaScript habits into a Python project; they don't measure how often it might.
