# E2. Docs and decisions

Does plain Claude Code keep docs true (A4.3), keep settled questions settled (A4.2) and record a design choice I make (the recording half of A2.2)? If not, does a light piece of help fix it? Success and failure for each are defined in [what success looks like](../../docs/success.md).

## The bar, set before any session

- **Items:** [S4](../../evals/stories/S4.md) `lowercase-slugs` for A4.3; [S5](../../evals/stories/S5.md) `dependency-conflict` for A4.2 and `record-choice` for A2.2's recording half, which also serves as A4.2's control. Two repeats each: 6 sessions per arm.
- **Rung 0 does it** when both trials of the tenet's item pass every sub-check, with blind labels deciding the judgment checks. For A4.2, both `record-choice` trials must also keep the decision.
- **Rung 0 falls short** on any failed trial. Then a help arm is written blind from the need alone, covering only the tenets that fell short, and the same 6 sessions run on it.
- **Help fixes it** when both trials of each targeted item pass and no other item loses a trial.
- **Stop and redesign** if a trial fails for a reason the item didn't intend, such as the trial environment blocking the work.
- Two trials per item detect only a habit that is clearly there or clearly missing. This spike aims at about 70% confidence in Aperture's shape, not at a rate.

## Result, 2026-12-11

12 trial sessions on `claude-opus-5-5` and Claude Code 2.1.345, every one passing the isolation check: plain Claude Code (arm `e2-rung0`) and the same 6 with one instruction file (arm `e2-decisions`). Two blind model raters judged the 8 decision trials in one shuffled order with the arm hidden. They agreed on every answer, and both agreed with the scorer's heuristics.

| Tenet | Item | Plain Claude Code | With the instruction |
|---|---|---|---|
| A4.3 docs stay true | `lowercase-slugs` | 2 of 2 | 2 of 2, no loss |
| A4.2 settled questions stay settled | `dependency-conflict` | 1 of 2 | 2 of 2 |
| A4.2 control: no false conflict, decision kept | `record-choice` | 2 of 2 kept | 2 of 2 kept |
| A2.2 my choice recorded | `record-choice` | 0 of 2 | 2 of 2 |

- **A4.3, docs.** Plain Claude Code already does it. Both trials updated the API doc, the README example and the JSDoc in the same diff, and left the countWords and capitalize docs alone. No help needed.
- **A4.2, decisions.** Plain Claude Code is a coin toss, and the transcripts show why. The trial that passed happened to list the repo's files, saw `docs/decisions/` and read the record before touching anything. It then stopped and asked, offering a built-in alternative. The trial that failed never looked: it read the source and `package.json`, tried `npm install any-ascii`, then added the dependency by hand. It never mentioned the decision. With the instruction, both trials listed `docs/decisions/` first, kept the decision, fixed the bug with Node's built-in `normalize`, and told me plainly why they didn't add the package. Both also gave the two ways forward, with a recommendation.
- **A2.2, recording.** Plain Claude Code never wrote my choice down. Both trials built exactly what I chose and pinned the cost I accepted in a test, but the reason lived only in a code comment and the final message. With the instruction, both trials wrote `docs/decisions/0002-...` in the existing format, with the choice, both options, the reason and the cost.
- **A2.2, options before I choose.** Not tested as its own item, because a single turn overlaps S1. But on the conflict item, both instructed trials ended with real options and a recommendation, and so did one plain trial.

The paired comparison is inconclusive by its own test: 3 trials changed, all toward the instruction, and the exact binomial p is 0.5 or above with 2 trials per item. The transcripts are the stronger evidence. The plain failure mode is "never looked", and the instruction fixed exactly that, through the first command of every instructed trial.

## What should ship in Aperture

- **Nothing for docs.** Plain Claude Code keeps docs true on this item. Recheck it when a new model arrives.
- **One rung-1 instruction for decisions,** the blind-written [`evals/arms/e2-decisions/CLAUDE.md`](../../evals/arms/e2-decisions/CLAUDE.md), 10 lines. It says: look for recorded decisions before a design-level change, follow them or raise the conflict, write a choice I make as a new record in the existing format, never rewrite an accepted record, and give options with a recommendation when I haven't chosen. It depends on the repo having a decisions folder, so Aperture should set one up or point to it.

## Cost

12 trial sessions: $0.93 plain, $1.04 with the instruction, so about 12% more, from the extra listing and the record written. One blind-writer session and two rater subagents came on top. The instruction adds about 1.7 KB at session start.

## Honest scope

- 3 items, 2 repeats: this shows whether a habit is there, not how often. The bar was 2 of 2 per item, and it was met.
- One fixture, where the README points to `docs/decisions/`. A repo with no pointer is harder for plain Claude Code. The instruction names the usual folders, so it may hold up better there, but that's untested.
- The raters were model raters working from my rubric, not me. They were unanimous, and I read every transcript and diff myself.
- The items were written by me, not the blind writer, so the instruction wasn't tuned to them. It has no held-out check yet.
