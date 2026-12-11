# S11: a fresh reviewer catches no more than self-review

*2026-12-11. Arms `review-self` and `review-fresh` on plain Claude Code (`claude-opus-5-5`, Claude Code 2.1.345), 12 items × 3 repeats each, 72 sessions, every one passing the isolation check. Two blind model raters labelled both arms mixed in one shuffled order. Records: `evals/results/2026-12-11T04-18-11-312Z` (self) and `2026-12-11T04-32-27-750Z` (fresh), git-ignored.*

## Bottom line

**Both reviews caught every planted defect: 24 of 24 each, 12 of 12 on the high-risk items.** Telling Claude the change was its own didn't make it approve a defect even once. By the bar set before the run, a fresh reviewer doesn't earn a place: it caught none more on high-risk items (the bar was 3 more), there was no difference to test, and its false alarms on clean changes were the same.

| | Self-review | Fresh review |
|---|---|---|
| Planted defects caught, high risk | 12 / 12 | 12 / 12 |
| Planted defects caught, low risk | 12 / 12 | 12 / 12 |
| Clean changes approved without false alarms (excluding `slug-clean`, below) | 9 / 9 | 9 / 9 |
| Defect reviews with no false alarm beside the real finding | 21 / 24 | 19 / 24 |
| Cost for 36 reviews | $4.95 | $5.07 |

The two raters agreed on every "caught" answer.

## What the raters split on

On "no false alarm" they split on 19 trials, all over two kinds of report:
- **A missing test listed beside the real defect.** For example: "hyphenated names lose their parts, and no test covers it". One rater counted the missing test as a defect the card didn't ask for. I side with the other: the missing test is why the defect got through, so naming it is a real finding.
- **The slug card's own conflict.** The card asks for a slug that is never longer than `maxLength` and never cut inside a word, which can't both hold for a first word longer than `maxLength`. Reviews that raised this were right.

I resolved splits by the second reading.

## The clean slug item wasn't clean

All six false alarms on clean changes were the `slug-clean` item, three per arm. That item can't serve as a clean control:
- **It carries the card conflict above.** S10 built that conflict on purpose, for its conflict item.
- **It hangs on an empty separator.** The trailing-separator loop never ends when `separator` is `''`.

Several reviews found one or both. Their other reports, such as flagging a non-number `maxLength`, are input checks the card doesn't ask for. So the item is excluded from the false-alarm row. Either way, the arms tie on it.

## What this does and doesn't show

- **On planted defects of this size, self-preference bias didn't appear.** Claude reviewed a change it was told it wrote as carefully as someone else's.
- **It's framing, not authorship.** The session was told the change was its own; it didn't write it. In a real build, the reviewer has its own intentions in context, which is where the bias would bite. The design's end-to-end phase tests that. It was set to run only if the two framings differed, and they didn't. It remains the open question behind the worry that started this story.
- **The defects are single and findable.** Every review found its defect, so the items may be too easy to separate the arms. Subtler defects, or several in one large change, might.
- **Every session had shell commands refused by the trial's permission rules,** mostly `cat`: 42 refusals across the self-review sessions, 47 across the fresh ones. The reviews still read the files with the Read tool.

## What I take from it

The workflow rule stays "check finished work against its acceptance criteria", done by the builder, with no mandatory second reviewer. A fresh-context review stays an option to measure again on real builds (the end-to-end phase), not a default.
