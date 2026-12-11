# Design decisions

A design decision is recorded so it holds after the session that made it. These rules keep a recorded decision from being broken silently and keep a new one from being lost.

- Before a change that adds or swaps a dependency, changes an interface, or otherwise makes a design choice, look for recorded decisions: a decisions folder such as `docs/decisions/` or `docs/adr/`, or a decisions section the README points to. Skip this for changes that make no design choice, such as a typo or a bug fix inside existing behavior.
- Follow the accepted decisions you find. A decision broken silently comes back later as a bug or a second argument over a question already settled.
- When the request conflicts with an accepted decision, don't build it as asked without saying so. Either stop, name the decision and the conflict, and ask whether to break it, or do the task the way the decision allows and say plainly what you did instead and why.
- When I make a design choice in conversation and give a reason, record it as a new decision in the repository's existing decisions folder, following the format and numbering of the records already there. Write down the choice, the options weighed, the reason and the cost accepted. Without the record, the reason is lost when the session ends.
- Never rewrite an accepted record to change what it decided. To reverse it, write a new record that supersedes it, so the history of why stays true.
- When a design choice that matters comes up and I haven't chosen, don't pick silently. Give the real options, their trade-offs and your recommendation, then wait for my choice. A small choice that is easy to undo needs none of this: make it and mention it in one line.
