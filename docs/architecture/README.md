# Architecture

This folder holds the diagrams and the guide for writing decision records and diagrams. The doc suite below lists every kind of design document this repo uses, arranged by the questions a reader brings.

## Doc suite

Design here is done in two halves that meet on each card:
- **Behavior:** story map, then user stories, then Given-When-Then scenarios, which become acceptance tests and, where judgment matters, eval stories.
- **Architecture:** quality-attribute scenarios, then decision records, then contracts, then fitness functions that keep the contracts true.

A card names the scenario it satisfies and the spec it changes, so neither half is skipped.

There is no big design up front. Each document is written when its trigger arrives, and the table shows the ones not yet written, so a gap is visible without being filled early.

| Question | Artifact | Where | Written when |
|---|---|---|---|
| Why does this exist, and for whom? | Vision | [Vision](../vision.md) | Exists |
| What does the user do, end to end? | Story map and user stories | [Story map](../story-map.md) | Exists. A story is added when triage puts new work in the backlog |
| What does success look like, apart from the evals? | Success and failure per story, with what each eval misses | [What success looks like](../success.md) | Exists. Written with each new story, before its eval |
| What exactly must a story do? | Given-When-Then scenarios | On each card | Just in time, when a card is refined |
| What do these words mean? | Glossary | [Glossary](../glossary.md) | Exists. A term is added on first use |
| Which qualities matter most, and how are they measured? | Quality-attribute scenarios, SLIs and SLOs | [Vision: quality attributes](../vision.md#quality-attributes), [eval stories](../../evals/stories/README.md) | Exists for the product. SLOs for the lab: card C009, “SLIs and SLOs for the lab” |
| What constrains the design, and why is it built this way? | Decision records | [Decision records](../decisions/README.md) | When a choice is costly to reverse or a reader would ask why |
| What is the system, and what does it talk to? | C4 context | [C4 context](c4-context.md) | Exists |
| What are its parts? | C4 containers | [C4 containers](c4-containers.md) | Exists. A component view only where it answers a real question |
| How does one scenario run? | Sequence diagrams | [One eval trial](seq-eval-trial.md), [blind labelling](seq-blind-labelling.md) | One per key scenario, written with the card that adds the scenario |
| How does work move? | State diagram, work model | [State: ticket and card](state-card.md), [work model](../work-model.md) | Exists |
| What are the records, and what does each field mean? | ERD and data dictionary | [ERD: eval lab records](erd-eval-lab.md), data dictionary: [evals/schemas](../../evals/schemas/) | Exists. The JSON Schemas for `meta.json`, `score.json` and `arm.json` are the data dictionary, and [a test](../../evals/lab/io/schemas.test.ts) validates every stored record against them, so they can't drift (card C002, “JSON Schemas for the trial record and arm manifest”). The ERD changes in the same PR as a schema that adds or links a record |
| What may callers rely on? | Interface contracts | Not yet | Card C002 for the records. The CLI's commands are documented in its help. No OpenAPI: there is no HTTP API. MCP or plugin contracts only if that delivery form is chosen |
| What happens in the work domain? | Event storming and domain events | Not yet | Before the board design in M4 |
| What could an attacker or an accident do? | STRIDE threat model | [Threat model: eval lab](threat-model.md) | Exists for the eval lab. Reviewed at each milestone close with the RAID log |
| What could go wrong in the project? | RAID log | RAID log | Kept privately, as a working note |
| What is checked automatically? | Fitness functions | [Fitness functions](../fitness-functions.md) | Exists. Each new rule adds one |
| How is the eval lab designed? | Design doc | [Design: eval lab](../design/eval-lab.md) | Exists |
| How do I do a recurring job? | Runbooks and templates | [Runbooks](../runbooks/README.md) | Exists. A runbook is added when a job recurs |
| What happens next? | Roadmap | [Roadmap](../roadmap.md); the parking lot is kept privately | Exists |

There is no SLA: an SLA is a contract with consequences for a customer, and there is no customer.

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
