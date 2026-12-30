# Designing for people

Defaults for any user-facing work: a product, a feature, a view or a label. The project's own research, personas or design practice win over these. Scale the depth to the work: a new product or a large feature works through all of it once and keeps the answers living; a single screen or a label change needs only the parts it touches.

## Who it's for, and what they already know

- **The audience.** Name who it's for and the baseline knowledge nearly all of them share. That baseline sets what words and ideas the interface can assume. Anything past it gets explained, shown or hidden until needed.
- **A day of use.** Describe a typical session with the tool: when someone sits down, what they bring, what they want done, and what "it worked" looks like for them. This grounds the story map in real moments, not in the feature list.
- **The problems and the outcomes.** What problems does it solve, what does it let people do that they couldn't before, and which features serve which problem? A feature with no problem behind it is a candidate to cut.

## Nouns and verbs, then views and flows

- **Forage for the nouns and verbs.** From the problems, the day of use and how people describe their work, list the things they deal with (nouns: an invoice, a client, a shift) and what they do with them (verbs: send, approve, reschedule). This is object-oriented UX: the nouns become the objects and views people move between, the verbs become their actions, and the relationships between nouns become navigation. Note each noun's relationships (one or many), its actions and the details people look for. The same map feeds the domain model, the API's resources and commands, and any tools an agent is given, so the interface and the code describe one world.
- **Use the audience's words.** The nouns and verbs are the words people already use, not the project's internal terms. A project's glossary is precise for the people building it (standard 3); the interface speaks the audience's language. Test each label: would someone from the audience, with no project context, know what it means and what happens when they press it? An engineer's canon on a button is a bug.
- **Views and flows.** Decide the views the nouns need, what each shows first, and the flows that carry people through the verbs, including the states beyond the usual one (empty, loading, error, not permitted, and offline or still syncing where that can happen) and the way back. The story map holds these: under each activity, the stories, and with them the views, objects and flows they need.

## Cognitive load

- **Working memory is small** (a handful of items at once). Don't make people remember things between screens; show them.
- **One main job per view.** Visual hierarchy says what matters first; white space separates what doesn't belong together.
- **Progressive disclosure.** Show the common path and tuck the rare options a step deeper, rather than showing every option at once. Decide deliberately what gets nested where.
- **Interruptions cost attention.** Notifications, badges and alerts are for what needs the person now; everything else waits in a place they visit.
- **Recognition over recall.** Visible options, sensible defaults and undo beat instructions people must remember.
- **Watch for friction and fatigue.** Repeated confirmations, dense screens, unclear states and dead ends wear people out. Each is a design problem, not a user failing.

## From first use to power use

- **A first-time user** in the audience can sit down and succeed without a manual. Onboarding, if any, teaches by doing.
- **Power users** may want shortcuts, bulk operations, saved views, automations, an API or command line, and imports and exports. Decide which ones this product's audience actually needs, not all of them.
- **Agents as users.** Decide whether an AI agent (such as Claude or Codex) should be able to drive the product for someone. If so, the actions need stable names, clear states and a way in that isn't only visual: an API, a command line, or accessible, well-labelled controls.
- Accessibility serves all of these: labelled controls, keyboard paths and readable contrast help people and agents alike.

## What proves it good

User-facing design is judgment work: settle what good looks like first, then look at the result (the standards' kinds of work). Useful checks:
- someone from the audience, or a fresh reader playing one, completes the main flow without help;
- every label passes the no-context test above;
- each view's main job is obvious at a glance;
- the power-user and agent needs that were chosen are met, and the ones left out were left out on purpose.
