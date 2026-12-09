# 0008. Draw C4 diagrams as Mermaid flowcharts with a key table

Status: accepted
Date: 2026-12-08 · Revisit when: Mermaid's C4 syntax supports a legend and free layout · Confidence: medium
Door: two-way

## Decision

I use the C4 model for structure (context, containers, components only where needed) and UML for state and sequence. All diagrams are Mermaid in Markdown, so they render on GitHub and every change shows in a diff. C4 diagrams are drawn as Mermaid flowcharts, not with Mermaid's C4 syntax, because that syntax has no legend and fixed styling. The cost is that each element's type and technology must be written into its label by hand.

## The problem

A reader should understand the system from a few pictures before reading code. Diagrams kept as images drift from the system unnoticed, because nobody sees them change in a review.

## What mattered

1. Diagrams render where readers already are (GitHub), with no extra tool.
2. Every change to a diagram is reviewable as text.
3. Each diagram can be read on its own: a title, element types, labelled arrows, and a key.

## Options I considered

- **Do nothing:** no diagrams, prose only. Rejected: the structure is easier to grasp in a picture.
- **Mermaid's C4 syntax.** Pro: built for C4. Con: no legend, fixed styling, layout follows statement order, and its own examples break basic C4 labelling rules.
- **Structurizr or PlantUML.** Pro: a real model behind the pictures, so diagrams can't disagree with each other. Con: another tool, and the images don't render as text in a GitHub diff.
- **Mermaid flowcharts following C4 rules, with a key table under each.** Chosen.

## Consequences

- Good: diagrams render on GitHub and diff as text.
- Good: the key table makes each diagram readable on its own, including in greyscale.
- Bad: Mermaid keeps no shared model, so two diagrams can disagree. A diagram change goes in the same PR as the change it describes, and decision records link the diagrams they change.
- Exit cost: low. Moving to Structurizr later means re-entering a handful of elements.

## How I check it

The docs check verifies that every diagram file has a title, a scope line and a key table.

## Advice received

None yet.

## Prediction and result

No prediction: a notation choice, not a measured one.

## Links

[Architecture guide](../architecture/README.md#diagrams). C4 model: c4model.com. Mermaid: mermaid.js.org.
