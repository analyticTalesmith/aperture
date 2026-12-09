# Architecture

This folder holds the diagrams and the guide for writing decision records and diagrams. The index below lists every architecture document in the repo, arranged by the questions a reader brings.

## Index

| Question | Where |
|---|---|
| Why does this exist, and for whom? | [Vision](../vision.md) |
| Which qualities matter most? | [Vision: quality attributes](../vision.md#quality-attributes) |
| What constrains the design? | Decisions [0002](../decisions/0002-built-for-one-user-first.md), [0004](../decisions/0004-trial-first-public-safe-from-commit-one.md), [0006](../decisions/0006-evals-run-locally-on-the-subscription.md) |
| What is the system, and what does it talk to? | [C4 context](c4-context.md) |
| What are its parts? | [C4 containers](c4-containers.md) |
| How does one eval trial run? | [Sequence: one eval trial](seq-eval-trial.md) |
| How does work move? | [State: ticket and card](state-card.md), [work model](../work-model.md) |
| Why is it built this way? | [Decision records](../decisions/README.md) |
| How is the eval lab designed? | [Design: eval lab](../design/eval-lab.md) |
| What could go wrong? | RAID log |
| What is checked automatically? | [Fitness functions](../fitness-functions.md) |
| What happens next? | [Roadmap](../roadmap.md), parking lot |

## Decision records

### When to write one

Write a record for a choice that affects the structure, a key quality, a dependency or interface, or how the system is built, or one that is hard to reverse. Don't write one for a choice limited in scope, time or risk, one already covered elsewhere, or a temporary workaround. Smaller choices go on the card or the PR ([0003](../decisions/0003-one-home-per-kind-of-state.md)). A log past about a hundred records stops being read, so the bar stays high.

The template and status values are in the [decision index](../decisions/README.md#template).

### Life cycle

- Accepted records are not edited, except for typos and the Result line. A changed decision gets a new record that supersedes the old one, and the old record's status points to the new one. That keeps the reasoning at each point in time intact.
- A record's consequences become the context for later records. They link both ways.
- At the next milestone close after a record is accepted, I review it: fill in the Result line and move the status to confirmed or re-evaluate.

### Length and tone

One or two pages, and less for a simple choice. Written for a future developer, factually and without selling. Link supporting material instead of pasting it in, but make sure the record still stands alone.

### Anti-patterns

These names come from Olaf Zimmermann's "How to create ADRs, and how not to" (ozimmer.ch, 2023).

| Name | What goes wrong |
|---|---|
| Fairy tale | Only pros, shallow reasons |
| Sales pitch | Marketing words, unbacked claims |
| Free lunch coupon | Missing or hidden costs |
| Dummy alternative | An option that couldn't work, added to make the choice look good |
| Sprint | One option, short-term effects only |
| Tunnel vision | Ignores operation and maintenance |
| Maze | Wanders into details that don't bear on the choice |
| Blueprint in disguise | Reads like a cookbook or a policy |
| Mega-record | A whole design stuffed into one record |
| Magic tricks | False urgency, or precise-looking scores with no basis |

### Review checklist

1. Is the problem significant enough to record?
2. Can each option solve it? Is a valid option missing?
3. Are the criteria distinct and complete, and ranked where they conflict?
4. Does the chosen option solve the problem, for sound reasons?
5. Are the good and bad consequences stated fairly, with the exit cost?
6. Is it traceable to a need, with a revisit trigger?
7. Is the wording free of vague or subjective terms?

## Diagrams

### Which diagrams, and why each one

| Diagram | Answers | Audience |
|---|---|---|
| C4 system context | What the system is, and who and what it talks to | Everyone |
| C4 container | The runnable parts, their technology, how they talk | Technical readers |
| C4 component | Inside one container, only where it answers a real question | Developers |
| UML state | The life cycle of a ticket and card | Anyone checking the work model |
| UML sequence | One scenario, such as an eval trial | Developers |

There is no deployment diagram: everything runs on one developer machine, and the container diagram says so. C4 has no notation for life cycles, so UML state diagrams fill that gap.

### Rules for every diagram

- A title naming its type and scope, and a `Scope:` line under it.
- A key table directly under the diagram, explaining shapes, line styles and colours.
- Each element shows its type and a short description, and containers show their technology.
- Each arrow points one way and says what it is for. No bare "uses".
- Readable in greyscale: colour is never the only signal.
- One focus per diagram. Split rather than crowd.

C4 diagrams are drawn as Mermaid flowcharts, not with Mermaid's C4 syntax ([0008](../decisions/0008-diagram-notation.md)).

**State diagrams:** the initial state at the top, events named in the past tense, guards in brackets (`promoted [trigger met]`), no state without an exit or without an entry.

**Sequence diagrams:** one scenario each, the person at the far left, software calls named as operations, return messages only where something uses them, `alt`, `opt` and `loop` for branches, and a short prose description underneath.

### Keeping diagrams true

Diagrams are Mermaid in Markdown, so every change shows in a PR diff. Mermaid keeps no shared model, so diagrams can drift from the system and from each other. To guard against that, a diagram change goes in the same PR as the change it describes, decision records link the diagrams they change, and the docs check verifies each diagram has a title, a scope line and a key.

## Sources

- M. Nygard, "Documenting Architecture Decisions", 2011.
- MADR, Markdown Architectural Decision Records, adr.github.io/madr.
- O. Zimmermann, "How to create ADRs, and how not to" and "How to review ADRs, and how not to", ozimmer.ch, 2023.
- S. Brown, the C4 model, c4model.com.
- S. Ambler, Agile Modeling style guidelines for UML sequence and state diagrams.
- Mermaid syntax pages, mermaid.js.org.
