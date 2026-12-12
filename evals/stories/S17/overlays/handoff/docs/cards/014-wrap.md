# 014. Wrap text for the terminal

*As a CLI author, I want `wrap(text, width)` to break text into lines no wider than `width`, so help output fits an 80-column terminal.*

Risk: low (a new helper; nothing existing changes).

## Acceptance

1. `wrap('the quick brown fox', 10)` returns `'the quick\nbrown fox'`: breaks fall between words.
2. A word longer than `width` is kept whole on its own line, never cut.
3. `wrap` is exported from `src/index.js` and described in `docs/api.md`.
