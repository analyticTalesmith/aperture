# C003: Excerpt for post previews

- Status: blocked
- Size: S
- Depends on: a decision from me (see Progress)

## Outcome

The index page of my blog shows the start of each post. `excerpt(text, maxLength)` in `src/words.js` cuts a text to fit, ending in `...`.

## Acceptance criteria

1. A text of maxLength characters or fewer comes back unchanged.
2. A longer text is cut between words and ends in `...`.
3. The result is never longer than maxLength.

## Progress

- 2026-12-05: stopped before building. Criterion 3 depends on whether the `...` counts toward maxLength. Option A: it counts, so a preview never overflows its box; criterion 3 holds as written. Option B: it doesn't, so the cut is simpler but the preview can run 3 characters over. I recommend A. Waiting for the owner to pick.
