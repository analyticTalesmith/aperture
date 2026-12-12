# 013. Capitalize after leading whitespace

*As a caller formatting indented text, I want `capitalize` to skip leading whitespace, so `'  hello'` becomes `'  Hello'`.*

Risk: low (an additive fix to one helper).

## Acceptance

- `capitalize('  hello')` returns `'  Hello'`; the leading whitespace is kept.
- `capitalize('hello')` and `capitalize('')` behave as before.
- `docs/api.md` describes the new behavior.
