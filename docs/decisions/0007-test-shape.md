# 0007. Shape the tests as a trophy, with a stated reason for every kept test

Status: accepted
Date: 2026-12-08 · Revisit when: the full suite takes over 60 seconds, or M2 closes · Confidence: medium
Door: two-way

## Decision

Static checks (types, lint, dead code) form the base. Unit tests cover pure logic. Most behavior is tested by running modules together against a real temporary folder and real git. End-to-end checks of model behavior are the evals, not the unit suite. Every test file that stays in the suite opens with a comment saying why it exists. The cost is writing that reason, and deleting throwaway tests once the code they drove is done.

## The problem

V2's suite grew test by test as a safety net after each incident. It reached about two thousand tests and an hour per run, and most of them started the whole command line just to check one thing. Nobody could tell which tests protected something that mattered. A suite that slow stops being run, and a suite nobody understands stops being trusted.

## What mattered

1. The suite runs in seconds, so it runs on every commit.
2. Each kept test protects a contract, a fixed regression or a scenario I can name.
3. Tests exercise real files and real git where the code does, because mocks of the file system hide the failures that matter here.

## Options I considered

- **Do nothing:** add tests as needed, with no target shape. Rejected: that is how V2's suite grew.
- **A classic test pyramid** (mostly unit tests with mocks). Pro: fast. Con: mocking git and the file system would test my mocks, not my code.
- **A trophy:** static checks at the base, a thin layer of unit tests, a broad middle of tests against real temp folders and git, and very few end-to-end tests. Chosen.

## Consequences

- Good: fast enough to run on every commit.
- Good: a reader can see what each test file protects.
- Bad: tests that touch the file system need care to clean up and to stay isolated from my real home folder.
- Exit cost: low.

## How I check it

- Every test file opens with a "Why this test exists" comment, and the docs check enforces it.
- CI reports the suite's run time, and this record moves to re-evaluate past 60 seconds.

## Advice received

- 2026-12-09, card C002, “JSON Schemas for the trial record and arm manifest” asked for tests that validate every stored record against JSON Schemas, with either a hand-written validator for the subset used or a validator library such as Ajv as a dev dependency. I wrote my own, in [`evals/lab/analysis/schema.ts`](../../evals/lab/analysis/schema.ts), about 100 lines. The schemas need only ten keywords (type, properties, required, additionalProperties, items, enum, minimum, minLength, pattern and local `$ref`), so a library would add its dependency tree to pin and follow for very little. The risk of my own is a keyword it silently doesn't check, so it refuses any keyword outside that list, and a test proves it does. Switch to Ajv if a schema needs a keyword the subset lacks, such as `oneOf` or `format`, or if the schemas are ever checked by other tools that need full conformance.

## Prediction and result

- Prediction: the suite stays under 10 seconds through M1.
- Result, 2026-12-22: not measured at the M1 close. Run today, the suite has 337 tests and takes about 19 seconds (`npm test`). That is over the 10-second prediction and under the 60-second re-evaluation trigger above.
- Change, 2026-12-22: the CI timing in "How I check it" was never built; a fresh architecture audit found CI runs `npm test` without reporting its time. I measure the suite by hand at each regression run instead.

## Links

[Postmortem](../case-study/01-v2-postmortem.md), [fitness functions](../fitness-functions.md).
