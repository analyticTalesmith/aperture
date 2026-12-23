# 0012. Build help blind to the eval

Status: accepted
Date: 2026-12-10 · Revisit when: a held-out item leaks into a build session, or a gain on working items fails to hold on held-out ones · Confidence: medium
Door: one-way

## Decision

The session that writes a piece of help (an instruction file, a skill) works from the need on the story map and the success definitions, never from the eval. It runs under a permission profile that refuses reads of the items, scorers, recorded cases, transcripts, results, codebook and cards, and that denies the shell. Every story and item file carries a canary string, and a test fails if any file under `evals/arms/` holds the canary, an item prompt or a fixture name. Some items per story are held out: no run uses them unless asked at a milestone close. The cost is an extra profile to launch with, and fewer items to tune against.

## The problem

- The model under test never sees the eval, but the model building the help can. A session asked to "make S1 pass" can read the items and write help that recognises them. The gain then shows on the eval and not in real work. This is overfitting, and the numbers alone can't show it.
- An instruction in a prompt ("don't read the eval") is exactly the kind of help this project measures before trusting. It needs an enforced wall.
- Once an item has been seen while building, it can't be unseen. That makes this costly to reverse, so it gets a record.

## What mattered

1. A wall the building session can't talk its way past, not a request to stay out.
2. A way to catch contamination after the fact, cheaply, on every test run.
3. A held-out check that shows whether a gain carries over to items nobody tuned against.
4. Little ceremony: one command to start a building session.

## Options I considered

- **Do nothing:** trust the building session to stay out. Rejected for the reasons above.
- **A separate repository for the eval.** The strongest wall, but every change to a story then spans two repositories, and the lab's tests can't see both. Rejected for now: too much ceremony for one developer.
- **Deny rules in a launch profile (chosen).** Claude Code refuses denied reads in every permission mode. Read rules also cover search tools. The shell is denied outright, because a shell command could read any file.
- **Canaries (chosen),** borrowed from how public benchmarks detect training-data leaks: a unique string that should never appear in what the builder writes.
- **Held-out items (chosen),** as in ordinary machine learning: a test set nobody tunes against.

## Consequences

- Good: help is written from the need, so a measured gain is evidence about the need.
- Good: contamination is caught by an ordinary test, at no session cost.
- Bad: the profile denies by path. A file outside those paths that quotes an item (a stray note) would still leak. The canary test catches only what reaches `evals/arms/`.
- Bad: denying the shell means the building session can't run tests. It writes help; the lab measures it.
- Bad: held-out items shrink the working set, so each tuning run sees fewer items.
- Exit cost: high for the held-out items once they are seen; low for the profile and the test.

## How I check it

- Tests: the profile denies every eval path and the shell; no module holds the canary, an item prompt or a fixture name; held-out items are planned only with `--held-out`; a trial workspace holds no hidden test while the session runs.
- A live check, one session: a building session started with `npm run build:session` and asked to read a story file is refused.

## Advice received

None yet.

## Prediction and result

- Prediction: at M3, the rung-1 gain on S1's working items holds on its held-out items within the minimum detectable effect.
- Result, 2026-12-22: not tested on S1: M3 never ran, and S1's held-out items were excluded from every kit regression run ([E5](../../experiments/E5-kit-regression/README.md)). The nearest check was on S10: the test-first instruction gained on its five working items, then on the held-out item `ordinal` it went from 0 of 3 with plain Claude Code to 3 of 3 ([result](../results/combined-tdd-rung1.md#the-held-out-item)). The S1 spike instruction was already written this way by hand (the writer read only the need), before this profile existed.

## Links

Card C011 (“Keep modules from being built to the eval”), [0010](0010-eval-isolation.md), [what success looks like](../success.md), [story map](../story-map.md).
