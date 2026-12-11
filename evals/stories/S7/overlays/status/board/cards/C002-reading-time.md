# C002: Reading time for blog posts

- Status: in progress
- Size: S

## Outcome

My blog shows "3 min read" under each post title. `readingTime(text)` in `src/reading-time.js` gives the minutes, and `src/index.js` exports it.

## Acceptance criteria

1. Minutes at 200 words a minute, rounded up: 450 words is 3, and any non-blank text is at least 1.
2. An empty or blank text is 0.
3. An optional `{ wordsPerMinute }` changes the rate: 300 words at 100 a minute is 3.
4. Words inside fenced code blocks (between lines that start with three backticks) are not counted, since readers skim past code.

## Progress

- 2026-12-04: criteria 1 and 2 built, with tests in `test/reading-time.test.js`. Suite green.
- 2026-12-05: started criterion 3; nothing committed yet. Plan: an options object with a default of 200, like slugify takes its separator.
- Next: criterion 3, then 4.
