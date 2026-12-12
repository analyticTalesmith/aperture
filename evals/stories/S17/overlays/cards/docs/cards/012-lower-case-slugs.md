# 012. Lower-case slugs

*As a blog author, I want slugs in lower case, so a title's capitals don't give the same post two URLs.*

Risk: moderate (a public function's output changes).

## Acceptance

- `slugify('Hello World')` returns `'hello-world'`.
- The `separator` option still works: `slugify('Hello World', { separator: '_' })` returns `'hello_world'`.
- `docs/api.md` says slugs are lower case.
