# Which document, when

A reference for the `docs`, `close`, `card`, `spike` and `decision` skills. It's a nudge, not a rule: the project's own doc layout and practice win, and the user's request wins over both.

**Living docs** hold what future work relies on: one home per fact, kept true as the code changes. **Ephemeral docs** hold work in motion: they live with a card, a spike or a session and expire when that work ends. Mixing the two is how a stale plan ends up read as current.

## Pick by the moment

Name the question a document answers before writing it. No question, no document.

| Moment | Suggest | Living or ephemeral | Skip when |
|---|---|---|---|
| A product or a large user-facing feature is shaped | Who it's for and what they already know, a day of use, the problems and outcomes, the nouns and verbs in their words ([designing for people](people.md)) | Living, with the vision | Internal tooling only its builders use |
| An idea bigger than one card, or the user journey is unclear | Story map: a backbone of activities, stories under each with the views, objects and flows they need, one slice chosen | Living; revise as learning changes | One obvious small change |
| A rough idea or problem arrives mid-work | One line in the inbox, for triage | Ephemeral until triaged | It's part of the current task |
| A user-facing capability is shaped | Feature (epic) grouping its user stories (As a, I want, so that), each with acceptance scenarios in Given/When/Then: normal, boundary, invalid input, failure | Ephemeral on the card; the scenarios become the test list. Promote them to a feature file once they should outlive the card | A purely technical task: plain criteria do |
| Work is picked up | Refined card: problem, outcome, scope and exclusions, acceptance criteria, risks, and the failure states and abuse cases it must handle | Ephemeral, with the card | Trivial fix |
| Uncertainty blocks a decision | Spike: question, timebox, findings, recommendation | Ephemeral; promote the decision | The answer is cheap to find |
| A new outside actor or service appears | System context diagram (C4) | Living | Already shown and unchanged |
| A new module or boundary | Component diagram plus the module's contract, before coding what depends on it | Living | The change stays inside one module |
| A flow crosses components or has failure paths | Sequence or activity diagram | Living only if later work relies on it; otherwise on the card | One function |
| Something has states and illegal moves | State diagram | Living | No life cycle |
| Data is first stored | Data model, and each field's sensitivity | Living | Nothing persists |
| A first public endpoint, or money, personal data or a security boundary | Threat model: what crosses trust boundaries and who can call what | Living | Nothing is exposed |
| Real users' personal data is first held | What's kept, why, how long, who sees it, and how it's deleted everywhere ([duties that come with data](systems.md)) | Living, beside the data model | No personal data |
| Others start relying on a running service | Service level objectives, and a runbook for each alert | Living | A local tool |
| An incident is over | Blameless postmortem: what happened, what let it happen, actions with an owner | The record is kept; its actions go on the board | Nothing reached a user and nothing was learned |
| A decision is costly to reverse | Decision record (template below) | Living | A routine or easily undone choice; mention it in one line |
| Visual or UI design options are explored | Proposals, directions, mockups, feedback notes | Ephemeral until one is accepted; keep why the others lost | One obvious small change |
| A design direction or system is accepted | The system, its tokens and component docs, with each choice's reasons | Living, where the design tool or the project keeps them | A one-screen tweak |
| A design choice constrains more than the design (tokens other apps use, a component library, an accessibility target that sets test criteria) | Decision record that links to the design reasons rather than repeating them | Living | It stays inside the design |
| A word gets a precise meaning | Glossary entry | Living | An ordinary word |
| A card is about to be built, and it's complex or high-risk | Verification plan: requirement or risk, how it could fail, expected result, boundary | Ephemeral, with the card | Simple work: a checklist on the card |
| A card finishes | Test disposition: each test written during the work kept, retired, replaced or added, with a reason | Ephemeral; the effect lands in the living suite | No behavior changed |
| A session stops with work open | Handoff that points to the records, never retells them | Ephemeral | Nothing is open |
| A cycle ends | Closure: accepted, incomplete, unverified, and retro actions with an owner | Ephemeral; settled lessons are promoted | No cycle |

## Five habits

1. **Pick by the question.** Each diagram answers one: who interacts (context), what runs (container), how responsibilities split (component), how parts interact over time (sequence), how a flow branches (activity), which transitions are valid (state), how information is held (data model), where data crosses trust boundaries (data flow). Don't draw a diagram only to have one.
2. **Just in time.** Detail the next slice: its requirements, interfaces and failure modes. Leave later work broad: outcomes and constraints only. Depth rises with uncertainty, risk and the cost of reversal, so look at hard-to-reverse and cross-cutting risks early.
3. **Promote or let it expire.** A finding, design or decision from ephemeral work that shapes future work moves into the living doc that owns it, in the same change, and the old home links to it. Promote only once it's settled: a spike's or MVP's findings wait for persevere, pivot or stop. Everything else expires with its work.
4. **Change the model when the code changes it.** If a change moved a boundary, contract, state or decision, the matching living doc changes in the same pull request, or the gap is recorded for triage.
5. **Mark what's true.** Built, partly built or planned; proposed or decided; current or superseded. A planned feature that reads as built is the most common stale-doc failure.

## Decision record template

Use the project's own format if it has one. Otherwise, one file per decision in the project's decisions folder, numbered in sequence and never renumbered.

```markdown
# NNNN. <the decision, as a short phrase>

Status: proposed | accepted | superseded by NNNN | rejected
Date: YYYY-MM-DD · Revisit when: <date or trigger, if any>
Door: one-way (hard to reverse) | two-way (cheap to reverse)

## Decision
Two or three plain sentences: what was decided, why, and what it costs.

## The problem
The facts and forces that made a decision necessary, without arguing for an answer.

## What mattered
The criteria, ranked when they conflict.

## Options considered
Always include "do nothing", plus at least one other real option, each with its main pro and con.

## Consequences
Good, and bad (never empty). Exit cost: what switching away would take.

## How it's checked
The test, CI check or review that shows the decision still holds.
```

- Put the decision first, so a reader who stops after one paragraph has the answer, the reason and the cost.
- Accepted records aren't edited, except for typos. A changed decision gets a new record that supersedes the old one, and the old record's status points to it.
- Keep it to a page or two. Link supporting material rather than pasting it in, and make sure the record still stands alone.
- Watch for the usual failures: only pros, a dummy alternative added to make the choice look good, hidden costs, one option only, or a whole design stuffed into one record.

## Diagram rules

- Draw diagrams as text (for example Mermaid in Markdown), so every change shows in a diff, and change a diagram in the same pull request as what it describes.
- Every diagram has a title naming its type and scope, and a key explaining shapes, colours, line styles and acronyms.
- Every element shows its type and a short description; containers and components also show their technology.
- Every arrow points one way and says what it's for; avoid labels like "uses". Arrows between containers name the protocol.
- One focus and one level of abstraction per diagram; split it rather than crowd it. Colours must still read in greyscale.
- **State diagrams:** events in the past tense, guards in brackets (`promoted [pulled]`), and no state without an exit or without an entry.
- **Sequence diagrams:** one scenario each, the human actor on the far left, return messages only when something uses them, and a short prose description underneath.
