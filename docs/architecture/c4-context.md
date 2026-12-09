# C4 system context: Aperture

Scope: the whole system at M0, and everything outside it that it depends on.

```mermaid
flowchart TB
  dev["Solo developer<br/>[Person]<br/>Builds projects with Claude Code;<br/>writes stories and reads results"]
  aperture["Aperture<br/>[Software system]<br/>Toolkit for Claude Code, plus the eval lab<br/>that proves each piece helps"]
  cc["Claude Code CLI<br/>[External system]<br/>The coding agent under test"]
  claude["Claude model service<br/>[External system]<br/>Runs the model, billed to the<br/>developer's subscription"]
  git["Git<br/>[External system]<br/>Version history for fixtures<br/>and for this repo"]
  gh["GitHub<br/>[External system, after publishing]<br/>Hosts the repo and runs CI"]

  dev -->|"writes stories, starts eval runs,<br/>reads results"| aperture
  aperture -->|"starts headless sessions<br/>on a fixture copy"| cc
  cc -->|"sends prompts and tool results<br/>over HTTPS"| claude
  aperture -->|"creates fixture repos,<br/>reads each trial's diff"| git
  aperture -.->|"pushes history; CI runs<br/>checks with no model calls"| gh

  classDef person fill:#dbe9f6,stroke:#1f4e79,color:#000
  classDef system fill:#1f4e79,stroke:#0b2540,color:#fff
  classDef external fill:#eeeeee,stroke:#555,color:#000
  class dev person
  class aperture system
  class cc,claude,git,gh external
```

## Key

| Element | Meaning |
|---|---|
| Light blue box | A person |
| Dark blue box, white text | The system being built |
| Grey box | An external system Aperture depends on but doesn't own |
| Solid arrow | A dependency in use at M0, labelled with its purpose |
| Dashed arrow | A dependency that starts only once the repo is published ([0004](../decisions/0004-trial-first-public-safe-from-commit-one.md)) |
