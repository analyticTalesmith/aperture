# 0015. Keep the eval lab's scoring and statistics pure, in four layers

Status: accepted
Date: 2026-12-08 · Revisit when: a scorer needs disk or process access · Confidence: high
Door: two-way

*Reconstructed on 2026-12-22 from the code and its history, after an architecture audit found this decision was made on day one but never recorded. The reason is sourced from the layering test's header and the eval-lab design; the options weighed are my reconstruction.*

## Decision
The lab's code lives in four layers, lowest first: core (types), analysis (statistics, scorers, the isolation proof), io (fixtures, the runner, records) and cli. A file may import only its own layer or a lower one, and only io and cli may touch the disk or start processes. This keeps scoring testable with no model and no disk, and lets a scorer be re-run offline on stored trials; the cost is passing data down instead of reading it where it's needed.

## The problem
A scorer decides a verdict. If it reads files or runs commands itself, it can only be tested by running a model, and a fixed scorer can't be applied to trials already stored. Rules like this decay quietly unless something checks them.

## What mattered
1. Scorers and statistics testable on recorded data, with no model calls.
2. Re-scoring stored trials offline after a scorer fix (`eval:rescore`).
3. A rule that a test enforces, not one that lives in a reader's memory.

## Options I considered
- **Do nothing (no layers):** simplest to start, but scorers would drift into reading files, and every scorer test would need a workspace.
- **Two layers (pure and impure):** close, but leaves types and the CLI mixed in with the logic.
- **Four layers with an import test (chosen):** a little ceremony, and each layer's job is obvious from its folder.

## Consequences
- Good: every scorer is tested on hand-built trial records; scorer fixes were re-applied to stored runs several times (E7's S12 and S21 fixes).
- Good: the I/O-heavy parts (runner, test runs) are few and easy to find.
- Bad: data the scorers need is collected by the runner up front, so a new kind of check sometimes means a new field in the trial record and its schema (`core/types.ts` and `trial-meta.schema.json` change together often).
- Bad: the rule covers `evals/lab` only; `kit/` and `scripts/` have no layer rule.
- Exit cost: low. Removing the test removes the rule.

## How I check it
`test/layers.test.ts` fails if a lab file imports a higher layer, or if core or analysis imports `node:fs`, `node:child_process`, `node:os` or a network module. It runs on every commit.

## Advice received
None recorded.

## Prediction and result
Prediction: none was written; this record is reconstructed after the fact.
Result, 2026-12-22: the audit found no import that breaks the rule.

## Links
[Eval-lab design: layers](../design/eval-lab.md#layers), [0005](0005-build-a-thin-eval-harness.md), [0011](0011-arm-hashes-and-otel-traces.md), [fitness functions](../fitness-functions.md).
