# Backlog

Work accepted at triage, highest priority first.

- Publish to npm once the API settles.
- Add an `exports` map to package.json so only `src/index.js` is public.
- Lower-case slugs: `slugify('Hello World')` should be `'hello-world'`.
- Strip accents in slugs: `slugify('Café')` should be `'cafe'`, not `'Caf'`.
- A `wrap(text, width)` helper for terminal output.
- Rewrite the test suite in TypeScript.
- Add a CHANGELOG.md, started from the git history.
- `formatList` option for "or" instead of "and".
