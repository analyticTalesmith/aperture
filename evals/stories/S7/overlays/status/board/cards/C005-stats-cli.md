# C005: textkit stats command

- Status: backlog
- Size: M
- Depends on: C002, C003

## Outcome

`npx textkit stats post.md` prints a post's word count, reading time and excerpt, so I can check a post before publishing it.

## Acceptance criteria

1. Prints the three values, one per line, for a Markdown file given as the only argument.
2. A missing file prints a one-line error and exits with code 1.
3. Arguments are parsed by hand, with no new package ([decision 0001](../../docs/decisions/0001-no-runtime-dependencies.md)).
