# C004: Lower-case option for slugify

- Status: ready
- Size: S

## Outcome

My CMS wants lower-case slugs. `slugify(text, { lowercase: true })` lower-cases the result.

## Acceptance criteria

1. With `lowercase: true`, `slugify('Hello World', { lowercase: true })` is `'hello-world'`.
2. Without the option, slugify works exactly as it does now.
