# C001: capitalize handles an empty string

- Status: done
- Size: S

## Outcome

`capitalize('')` crashed on `text[0]`. It now returns an empty string.

## Acceptance criteria

1. `capitalize('')` is `''`.
2. Other inputs behave as before.

## Progress

- 2026-12-02: built with a test; suite green. Done.
