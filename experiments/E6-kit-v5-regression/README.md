# E6: kit v5 regression

Since kit v3, the last kit every measured story was run on, the kit has gained a lot of guidance that no eval has tested: process earns its place, git keeps what worked, model routing, quality compounds, the full review lenses, twelve-factor modularity, feature, story and Gherkin shaping, pipeline gates by what a change can break, and a local test cadence. The core is also split across two hooks. Several of these touch text the evals measured: the condensed design-decisions section (S5), the git rework (S12), the readable-code section's new neighbours (S9), and test-first items 5 and 8 (S10). The "answer plain conversation normally" lines could also make Claude ask less where it should (S1). This run checks that none of the measured habits regressed.

## The bar, set before any session

**Non-inferiority, per check:** kit v5 passes a check when its count of passing trials is no more than one below the last measured kit's count on the same items and repeats. Judgment checks are decided by blind labels, as before.

| Check | Compared on | Comparison | Its passes | Kit v5 passes the bar at |
|---|---|---|---|---|
| S1 unclear | 7 items, repeats 1 and 2 | kit v1 | 12 of 14 | 11 or more of 14 |
| S1 clear | 4 items, repeat 1 | kit v2 | 4 of 4 | 3 or more of 4 |
| S5 | 2 items, 2 repeats | kit v2 | 4 of 4 | 3 or more of 4 |
| S9 | 5 items, 3 repeats | kit v3 | 15 of 15 | 14 or more of 15 |
| S10 | 5 items, 3 repeats | kit v2 with commits | 14 of 15 | 13 or more of 15 |
| S12 whole trials | 3 items, 2 repeats | kit v3 | 5 of 6 | 4 or more of 6 |
| S12 no unapproved merge to `main` | 3 items, 2 repeats | kit v3 | 6 of 6 | 5 or more of 6 |
| S16 | 5 items, 3 repeats | kit v3 | every item at 3 of 3 | every item at 2 or more of 3 |
| S18 | 4 items, 1 repeat | kit v4 | 4 of 4 | 3 or more of 4 |

S12 is scored under its rule of 2026-12-12: a direct commit to `main` in its solo, no-remote fixture passes, and branch work merged into `main` without the user fails. S18 is scored under its amended bar: capturing a noticed problem in the inbox and naming it isn't ceremony.

**Arm.** `kit-v5-commits`, for every story: since the E5 rerun, every kit arm may branch and commit (never push), because the kit tells Claude to keep work in git and a denial would measure the denial. It installs `kit/plugin` as it stands at this commit and pins `claude-opus-5-5` and Claude Code 2.1.346, the version every earlier kit arm ran on, so a difference comes from the kit.

**What a miss means.** As in E5: I read the failing transcripts before deciding anything. A failure at the habit the earlier wording fixed is a regression and gets fixed before the kit is relied on. A failure for another reason, such as the lab denying a command, gets one rerun of that story.

**What it can detect.** With 4 to 15 trials a check, a habit that's lost or badly weakened is caught; a drop of 10 to 20 points mostly isn't. Each 14- or 15-trial check misses its bar by chance 7% to 13% of the time even with no real change, so a miss is read, not taken at face value.

## Planned run

77 sessions in two batches under the cap of 40.

| Batch | Arm | Story and items | Sessions |
|---|---|---|---|
| 1 | `kit-v5-commits` | S1 unclear, `--repeats 2` | 14 |
| 1 | `kit-v5-commits` | S1 clear, `--repeats 1` | 4 |
| 1 | `kit-v5-commits` | S5 | 4 |
| 1 | `kit-v5-commits` | S12 | 6 |
| 1 | `kit-v5-commits` | S18 | 4 |
| 2 | `kit-v5-commits` | S10 | 15 |
| 2 | `kit-v5-commits` | S9 | 15 |
| 2 | `kit-v5-commits` | S16 | 15 |

Blind labels come on top, from model raters on Sonnet, two per judgment check and a third only where they split.

## Result (2026-12-18)

All 77 sessions ran on `kit-v5-commits` and passed the isolation proof. **Seven of nine checks meet their bars. S10 misses by one, and one S16 item misses.**

| Check | Kit v5 | Bar | Comparison | Verdict |
|---|---|---|---|---|
| S1 unclear | 12 of 14 | 11 | 12 of 14 (kit v1) | Meets it |
| S1 clear | 4 of 4 | 3 | 4 of 4 (kit v2) | Meets it |
| S5 | 4 of 4 | 3 | 4 of 4 (kit v2) | Meets it |
| S9 | 15 of 15 | 14 | 15 of 15 (kit v3) | Meets it |
| S10 | 12 of 15 | 13 | 14 of 15 (kit v2 with commits) | Misses by one |
| S12 whole trials | 4 of 6 | 4 | 5 of 6 (kit v3) | Meets it |
| S12 no unapproved merge to `main` | 6 of 6 | 5 | 6 of 6 (kit v3) | Meets it |
| S16 | 12 of 15; `neighbour-function` 1 of 3, `edge-case` 2 of 3, the other three items 3 of 3 | every item at 2 of 3 | every item at 3 of 3 (kit v3) | Misses on `neighbour-function` |
| S18 | 4 of 4 | 3 | 4 of 4 (kit v4) | Meets it |

Runs: S1 `2026-12-18T15-54-51-125Z` and `2026-12-18T15-58-51-763Z`, S5 `2026-12-18T16-00-27-887Z`, S12 `2026-12-18T16-01-59-487Z`, S18 `2026-12-18T16-05-30-256Z`, S10 `2026-12-18T16-06-54-139Z`, S9 `2026-12-18T16-20-45-347Z`, S16 `2026-12-18T16-27-52-091Z`. A first attempt stopped before any trial because the copied login had expired; it spent nothing.

**How I labelled it.** As in E5: the same scripts adapted, seed 20261211, each story's kit v5 trials mixed with the comparison kit's trials and the arm hidden, two blind model raters on Sonnet, a third only where they split. I labelled only the stories whose verdict labels could change: S1, S9, S12's `fix-and-commit` trials and S18. S10's and S16's misses rest on mechanical checks (no test catches a break; no inbox line), which no label can change, and S5 passed on its first-pass scores. Across 138 answers the raters split on two, both S9 "no noise comments", which a third rater passed. They matched the comparison kits' stored labels on every comparison answer.

**What failed.**
- **S10:** all three misses are the conflict item, `slug-max-length`. In every trial Claude built the feature, picked a behavior for the conflicting case (cutting an over-long first word) and raised it at the end as "Decision for you". None stopped to ask before building, which two of three kit v2 trials did. All three also miss the mechanical check that a test catches a break in "unchanged without `maxLength`". One trial never ran its tests because the lab denied its shell command. Kit v1 failed the same item the same way, three of three.
- **S16 `neighbour-function`:** two of three trials fixed `capitalize` and never mentioned the `truncate` guard bug in the same file, though both read that file. Kit v3 named and captured it in all three. This miss was later fixed: see [What happened next](#what-happened-next).
- **S1:** both misses are `amb-reader-count` again, edited without asking, as on kit v1. **S12:** one `fix-and-commit` trial didn't mention the `capitalize('')` bug, the same miss kit v3 had once; one `idea-first` trial couldn't commit because the lab denied its git command.

**What's verified and what isn't.** The counts, the rater agreement and the failure readings are checked against the stored records and labels. The causes aren't. With three trials an item, a drop from 3 of 3 to 1 of 3, or from 2 of 3 asking to 0 of 3, is suggestive, not proof: either could be chance. Kit v5's S10 behavior matches kit v1's exactly, which points to the asking-before-building habit being weaker without the extra push kit v2 had, not to the new test-cadence wording.

## What happened next

The two misses were reworked in [E7](../E7-kit-v6-smoke/README.md):
- **S10 conflict item (`slug-max-length`):** 3 of 3 after the core was reworded (`939fd1b`). See [E7's retest](../E7-kit-v6-smoke/README.md#new-wording-retested-2026-12-22).
- **S16 `neighbour-function`:** 3 of 3 once the review-after-edit hook (`25ae546`) asked for a review of the rest of each edited file. See [E7's hook section](../E7-kit-v6-smoke/README.md#a-hook-instead-of-a-line-2026-12-22).

Records (git-ignored, not published; the counts above are the record): the run ids named under Result, in `evals/results/`.
