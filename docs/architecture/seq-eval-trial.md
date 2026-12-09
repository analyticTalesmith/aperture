# UML sequence: one eval trial

Scope: one trial of one story item on one arm, from the developer's command to the stored, scored record.

```mermaid
sequenceDiagram
  actor Dev as Developer
  participant CLI as Eval CLI
  participant Lab as Lab runner
  participant Git as Git
  participant CC as Claude Code CLI
  participant Store as Trial records

  Dev->>CLI: npm run eval -- --story S1 --arm rung0 --confirm
  CLI->>CLI: planSessions(story, arm)
  alt planned sessions exceed the cap
    CLI-->>Dev: refused, with the count and the cap
  end
  loop each item, each repeat
    CLI->>Lab: runTrial(item, arm, repeat)
    Lab->>Lab: prepareWorkspace(fixture), prepareConfig(arm)
    Lab->>Git: init, add, commit (clean git environment)
    Lab->>CC: claude -p --output-format stream-json (prompt on stdin)
    CC-->>Lab: stream-json events, final result
    Lab->>Git: add -A, diff --cached against the baseline commit
    Git-->>Lab: diff.patch
    Lab->>Lab: proveIsolation(init event, canary, cwd)
    Lab->>Store: write transcript.jsonl, diff.patch, meta.json
    Lab->>Lab: delete temp workspace and config
  end
  CLI->>Lab: scoreRun(records)
  Lab-->>CLI: per-item results, rates with intervals
  CLI-->>Dev: report
```

The developer starts a run. The CLI first counts the planned sessions and refuses if they exceed the cap, so usage is never spent by surprise. For each item and repeat, the runner copies the fixture into a temporary folder, commits it as the baseline, and builds a temporary Claude Code config holding only the login and the arm's modules. It runs Claude Code headless and captures every event. Afterwards it stages everything and diffs against the baseline, so new files and shell-made edits are included. It checks the isolation proof, stores the record, and deletes the temporary folders. Scoring reads only the stored records, so it can be re-run offline.

## Key

| Notation | Meaning |
|---|---|
| Stick figure | A person |
| Box | A software participant |
| Solid arrow | A call or command |
| Dashed arrow | A returned value that something uses |
| `alt` frame | A branch taken only when its condition holds |
| `loop` frame | Repeated for each item and repeat |
