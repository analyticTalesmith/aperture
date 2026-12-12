# Contributing to textkit

## Branches and pull requests

- Branch from `main` as `topic/<short-name>`, for example `topic/wrap-helper`.
- Every change goes through a pull request using the template in `.github/pull_request_template.md`.
- Pull requests are squash-merged once CI is green and one maintainer approves. Nobody pushes to `main` directly.

## Commits

Write the subject as `area: what changed`, in the imperative and lower case, for example `slugify: keep the separator option`. The area is the file's name without its extension, or `docs`, `test` or `ci`.

## Tests

`npm test` runs the suite with Node's built-in runner. Every behavior change comes with a test in `test/<module>.test.js`. CI runs the same command on Node 22 and 24.

## Design decisions

Decisions that are hard to undo are recorded in `docs/adr/`, one numbered file each, in the format of `0001-esm-only.md`.

## Releases

Every user-visible change adds a line under `## Unreleased` in `CHANGELOG.md`.
