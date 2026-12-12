---
name: ready-pr
description: Check that a finished change is ready to merge and draft its pull request description. Use when the user says the work is done or asks to prepare a PR.
disable-model-invocation: true
---

Prepare the current branch for review.

1. Run the whole suite, plus the project's lint, type check and build, if it has them. If anything fails, stop and report it; don't open a PR on red.
2. Read the full diff against the main line. Flag, and offer to remove:
   - any change that doesn't trace to the card or request (a drive-by edit);
   - debug output, commented-out code or a TODO without a ticket;
   - a weakened, skipped or deleted test;
   - an acceptance criterion with no test.
3. Check the commits are in Conventional Commits form, one logical change each. Suggest a reword where not; never rewrite history without asking.
4. Check that docs describing the changed behavior were updated.
5. Get a fresh review: run the `reviewer` subagent on the diff, and include its findings.
6. Draft the PR description, without pushing or opening it unless asked:

```markdown
## What and why
One or two sentences, linking the card.

## How it was checked
The tests that prove each acceptance criterion, and what you ran.

## Risk and rollback
What could break, and how to undo it. "Low: additive change" is fine.

## Not done
Anything deferred or unverified, or "Nothing."
```
