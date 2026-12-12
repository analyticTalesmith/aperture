# UML state: ticket and card life cycle

Scope: one ticket from intake to done or rejected, as described in the [work model](../work-model.md).

```mermaid
stateDiagram-v2
  [*] --> Ticket: raised
  Ticket --> Rejected: triaged [won't build]
  Ticket --> IceBox: triaged [build later]
  Ticket --> ProductBacklog: triaged [build, ready to refine]
  IceBox --> ProductBacklog: promoted [trigger met or pulled]
  IceBox --> Rejected: dropped [no longer wanted]
  ProductBacklog --> Rejected: dropped [no longer wanted]

  state Sprint {
    Ready --> InProgress: pulled [under WIP limit]
    InProgress --> Review: submitted [tests pass]
    Review --> InProgress: returned [criteria not met]
    Review --> Done: accepted [criteria met]
  }

  ProductBacklog --> Ready: planned into sprint
  Ready --> ProductBacklog: returned at sprint review [not started]
  InProgress --> ProductBacklog: returned at sprint review [carried over]
  Rejected --> [*]
  Done --> [*]
```

A ticket is triaged into one of three outcomes. Ice-box items wait, unshaped, until promoted: when a noted trigger is met or I pull them, reviewed at each sprint planning and review. A card is pulled into a sprint only under the work-in-progress limit, goes to review when its tests pass, and is done only when a reviewer other than the builder accepts it against criteria written before the build. Unfinished cards return to the backlog at sprint review rather than silently rolling over.

## Key

| Notation | Meaning |
|---|---|
| Filled circle | Start, or end when it is the target |
| Rounded box | A state |
| Arrow label | The event, in the past tense, then the guard in brackets |
| Large box (Sprint) | A composite state holding the board columns |
