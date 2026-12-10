# ERD: eval lab records

Scope: the eval lab's inputs (eval stories, items, fixtures, arms) and the records one run writes (trials, arm manifests, scores, sub-checks, blind labels and classified disagreements), as they are stored on disk today.

This diagram shows how the records relate, so a reader sees the data model before opening a schema. The [JSON Schemas](../../evals/schemas/) remain the data dictionary: they hold every field and its meaning, and [a test](../../evals/lab/io/schemas.test.ts) keeps stored records true to them. The diagram lists only the fields that join one entity to another, plus a few that say what the entity is for, so it has fewer places to drift.

```mermaid
erDiagram
  EVAL_STORY ||--|{ ITEM : "lists in items"
  FIXTURE ||--o{ EVAL_STORY : "is named by fixture"
  ITEM ||--o{ TRIAL : "is run as, by story and item"
  ARM ||--o{ TRIAL : "is run on, by arm id"
  ARM ||--o{ ARM_MANIFEST : "is expanded into, by arm id"
  FIXTURE |o..o{ TRIAL : "is hashed as fixtureHash"
  RUN ||--|{ TRIAL : "holds a folder per trial"
  TRIAL ||--o| ARM_MANIFEST : "stores arm.json, hashed as armHash"
  TRIAL ||--o| SCORE : "is scored in score.json"
  SCORE ||--o{ SUB_CHECK : "lists in checks"
  TRIAL ||--o| LABEL : "is labelled in label.json"
  LABEL }o..o{ SUB_CHECK : "judges, matched by name"
  TRIAL ||--o| DISAGREEMENT : "has classified in disagreement.json"
  DISAGREEMENT }o..o{ SUB_CHECK : "explains, matched by name"

  EVAL_STORY {
    string story PK "S1, S2"
    string fixture FK "fixture folder name"
    int repeats "repeats per item"
  }
  ITEM {
    string id PK "unique within its story"
    string kind "ambiguous, clear or scoped"
    string prompt "what the trial is asked"
    string hidden "optional hidden test file"
    string overlay "optional folder laid over the fixture"
  }
  FIXTURE {
    string folder PK "name under evals/fixtures"
  }
  ARM {
    string id PK "rung0"
    int rung "intervention ladder rung"
    string model "pinned model id"
    string claudeCodeVersion "pinned version"
    string modules "folder under evals/arms, or null"
  }
  ARM_MANIFEST {
    string arm FK "arm id"
    object policy "session rules"
    object builtins "reviewed built-in list, or null"
    string modulesHash "hash of modules folder, or null"
  }
  RUN {
    string folder PK "start time under evals/results"
  }
  TRIAL {
    string story FK "eval story id"
    string item FK "item id"
    string arm FK "arm id, a label for people"
    int repeat "from 1"
    string armHash "hash of arm.json, pools results"
    string fixtureHash "hash of the fixture folder"
    object isolation "ok and failures"
  }
  SCORE {
    string item FK "same as the trial"
    int repeat "same as the trial"
    bool passed "every check passed"
    bool needsLabel "a person must label it"
  }
  SUB_CHECK {
    string name PK "stable within a scorer"
    bool passed "this check's verdict"
    string note "optional context"
  }
  LABEL {
    string item FK "same as the trial"
    int repeat "same as the trial"
    int seed "shuffle seed of the labelling session"
    int position "place in the shuffled order"
  }
  DISAGREEMENT {
    string item FK "same as the trial"
    int repeat "same as the trial"
    string cause "per check: scorer bug, wrong criterion or labelling error"
  }
```

## Key

| Notation | Meaning |
|---|---|
| Box | An entity: one kind of record or input file. Its rows are a selection of its fields as type, name, key and a short comment, not the full list |
| `PK` | The field that names the entity among its siblings. Most ids are unique only within their parent, such as an item id within its story |
| `FK` | A field that holds another entity's id |
| Solid line | One is stored inside the other: a nested array in the same file, or a file in the same folder |
| Dashed line | A reference by id, name or hash between records stored apart |
| `\|\|` at an end | Exactly one |
| `\|o` at an end | Zero or one |
| `\|{` at an end | One or more |
| `o{` at an end | Zero or more |

Each line is read from the entity at one end, through the label, to the other. For example, "an eval story lists in items one or more items".

## Where each entity lives

| Entity | Stored as | Schema or source |
|---|---|---|
| Eval story | `evals/stories/<story>.items.json`, with the prose in `<story>.md` | `Story` in [types.ts](../../evals/lab/core/types.ts); stories are listed in the [eval stories README](../../evals/stories/README.md). No JSON Schema |
| Item | An entry in the story's `items` array | `Item` in [types.ts](../../evals/lab/core/types.ts). No JSON Schema |
| Fixture | A folder under `evals/fixtures`, such as [fx-lib](../../evals/fixtures/fx-lib/) | The folder itself. A trial's `fixtureHash` is `hashFolder` in [workspace.ts](../../evals/lab/io/workspace.ts) |
| Arm | An entry in [evals/arms.json](../../evals/arms.json) | `Arm` in [types.ts](../../evals/lab/core/types.ts). No JSON Schema |
| Arm manifest | `arm.json` in each trial folder | [arm-manifest.schema.json](../../evals/schemas/arm-manifest.schema.json), built by [manifest.ts](../../evals/lab/analysis/manifest.ts) |
| Run | A folder `evals/results/<start time>`, which git ignores | No record of its own: the folder is named in [main.ts](../../evals/lab/cli/main.ts) when the run command starts |
| Trial | A folder `<story>-<item>-<arm>-r<repeat>` in its run folder, holding `meta.json`, `diff.patch`, `transcript.jsonl`, `debug.log`, `arm.json` and `trace.json` | [trial-meta.schema.json](../../evals/schemas/trial-meta.schema.json) for `meta.json`; the folder is written by `writeTrial` in [store.ts](../../evals/lab/io/store.ts) |
| Score | `score.json` in the trial folder | [score.schema.json](../../evals/schemas/score.schema.json) |
| Sub-check | An entry in the score's `checks` array | The `checks` items in [score.schema.json](../../evals/schemas/score.schema.json) |
| Label | `label.json` in the trial folder, written by the label command | [label.schema.json](../../evals/schemas/label.schema.json) (C004) |
| Disagreement | `disagreement.json` in the trial folder, written by the agreement command | [disagreement.schema.json](../../evals/schemas/disagreement.schema.json) (C005) |

## What the cardinalities rest on

- **A trial has at most one arm manifest.** Every trial written today has `arm.json`, but trials recorded before arm hashes existed have none, and their `meta.json` has no `armHash`. The same holds for `fixtureHash`, which is why a trial's link to its fixture is zero or one.
- **A trial has at most one score.** A trial that fails the isolation proof is kept but never scored, so it has no `score.json` ([decision 0010](../decisions/0010-eval-isolation.md)).
- **A score may list no sub-checks.** The schema doesn't require any, though every scorer today runs at least one.
- **A run holds one or more trials.** The run folder is created only when its first trial is written. An isolation probe writes one trial, with the story `probe`, in a run folder of its own named `probe-<start time>`.
- **A trial has at most one label, and at most one disagreement record.** A trial that failed isolation is never labelled. A disagreement record exists only once the trial is labelled, disagrees with its score on at least one sub-check, and I have classified it.
- **The arm id in `meta.json` is a label for people.** Results are pooled by `armHash`, because two trials with the same arm id can still differ in policy, built-ins or modules ([decision 0011](../decisions/0011-arm-hashes-and-otel-traces.md)).

## What isn't shown

- **The trial's other files.** `diff.patch`, `transcript.jsonl`, `debug.log` and `trace.json` are raw outputs of one trial, not records that relate to others, so they are listed above rather than drawn.
- **Recorded cases** in `evals/recorded`, which test the scorers without a session and never become trials.
