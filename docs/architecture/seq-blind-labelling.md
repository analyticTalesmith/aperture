# UML sequence: blind labelling

Scope: one labelling session over one stored run, from the developer's command to the `label.json` files written, including a stop and a resume.

```mermaid
sequenceDiagram
  actor Dev as Developer
  participant CLI as Eval CLI
  participant Lab as Label logic
  participant Store as Trial records

  Dev->>CLI: npm run eval:label -- run-folder
  CLI->>Store: labellableTrials(run-dir)
  Store-->>CLI: trial folders that passed the isolation proof
  CLI->>Store: readLabel(each trial)
  Store-->>CLI: labels already written
  alt no labels yet
    CLI->>CLI: newSeed()
  else labels exist
    CLI->>Lab: sessionSeed(labels)
    Lab-->>CLI: the seed stored in them
  end
  CLI->>Lab: labelOrder(trials, seed), firstUnlabelled(order, labelled)
  Lab-->>CLI: shuffled order, start position
  loop each unlabelled trial in the order
    CLI->>Store: readTrialToLabel(trial)
    Store-->>CLI: item, final message, diff (no score, no arm)
    CLI->>Lab: renderView(trial, position, total)
    CLI-->>Dev: prompt, item criteria, final message, diff
    loop each sub-check the story's scorer runs
      CLI-->>Dev: sub-check? [y/n]
      Dev->>CLI: y, n or q
      opt q
        CLI-->>Dev: stopped, this trial not saved
      end
    end
    Dev->>CLI: optional note
    CLI->>Store: writeLabel(trial, label) after schema validation
  end
  CLI-->>Dev: all trials labelled
```

The developer starts a session on a stored run. Only trials that passed the isolation proof are offered, because a refused trial is never scored and a label on it would have nothing to agree with. The trials are shuffled with a seed. On the first session the seed is new; on every later one it is read back from the labels already written, so the order stays the same and the session resumes at the first unlabelled trial. Every label stores the seed and its position, so the order can be rebuilt to audit a session.

Each trial is shown by its position, never its folder name, which contains the arm. The view is built from the item's definition, Claude's final message and the diff only: `score.json`, `arm.json` and `trace.json` are never read, and of `meta.json` only the story, item, repeat and final message are passed on. The sub-checks asked are the scorer's own list for that item, so labels and scores always name the same checks. Typing `q` stops without saving the current trial. A label is written only if it validates against [label.schema.json](../../evals/schemas/label.schema.json).

## Key

| Notation | Meaning |
|---|---|
| Stick figure | A person |
| Box | A software participant |
| Solid arrow | A call, a command or an answer typed by the developer |
| Dashed arrow | A returned value that something uses, or text shown to the developer |
| `alt` frame | One of two branches, by condition |
| `opt` frame | A step taken only when its condition holds |
| `loop` frame | Repeated for each trial, or for each sub-check |
