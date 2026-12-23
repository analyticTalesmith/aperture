# C4 container: Aperture at M0

*A snapshot from M0, kept for history. Since then the bundle became the kit plugin ([kit/README.md](../../kit/README.md)), with a Codex adapter, and the spikes and kit checks ran as [experiments](../../experiments/README.md); the CLI now has more commands than `dry` and `run` (see `evals/lab/cli/main.ts`).*

Scope: the runnable parts of Aperture at M0, all on one developer machine. The product modules (bundle) start at M3 and are shown dashed.

```mermaid
flowchart TB
  dev["Solo developer<br/>[Person]"]

  subgraph machine["Developer machine (Windows)"]
    subgraph aperture["Aperture [Software system]"]
      cli["Eval CLI<br/>[Container: TypeScript on Node]<br/>dry and run commands;<br/>enforces the session cap"]
      lab["Lab library<br/>[Container: TypeScript on Node]<br/>runner, fixture setup, scorers,<br/>statistics, isolation proof"]
      stories["Stories and fixtures<br/>[Container: Markdown, JSON, files]<br/>what to test and on what"]
      results["Trial records<br/>[Container: JSONL, patch, JSON files]<br/>transcript, diff, meta per trial;<br/>not in git"]
      docs["Docs and records<br/>[Container: Markdown with Mermaid]<br/>decisions, design, results pages"]
      hooks["Public-safety scan<br/>[Container: TypeScript, git hooks]<br/>refuses private details"]
      bundle["Bundle<br/>[Container: CLAUDE.md, skills, hooks]<br/>product modules, from M3"]
    end
    cc["Claude Code CLI<br/>[External system]"]
    git["Git<br/>[External system]"]
  end

  claude["Claude model service<br/>[External system]"]

  dev -->|"runs npm scripts"| cli
  cli -->|"loads stories, plans trials"| lab
  lab -->|"reads items and fixture files"| stories
  lab -->|"copies fixture, commits baseline,<br/>reads diff (git CLI)"| git
  lab -->|"spawns claude -p,<br/>reads stream-json on stdout"| cc
  cc -->|"HTTPS"| claude
  lab -->|"writes transcript, diff, meta"| results
  dev -->|"reads transcripts and results"| results
  dev -->|"commits"| hooks
  hooks -->|"scans staged diff and messages"| git
  lab -.->|"loads an arm's modules<br/>into the trial config"| bundle

  classDef person fill:#dbe9f6,stroke:#1f4e79,color:#000
  classDef container fill:#2e75b6,stroke:#1f4e79,color:#fff
  classDef data fill:#ffffff,stroke:#1f4e79,color:#000
  classDef external fill:#eeeeee,stroke:#555,color:#000
  classDef future fill:#ffffff,stroke:#888,color:#555,stroke-dasharray:5 5
  class dev person
  class cli,lab,hooks container
  class stories,results,docs data
  class cc,git,claude external
  class bundle future
```

## Key

| Element | Meaning |
|---|---|
| Light blue box | A person |
| Mid blue box, white text | A container that runs code |
| White box, blue border | A container that holds data (files) |
| Grey box | An external system |
| Dashed box and arrow | Planned, not built at M0 |
| Outer frames | Deployment boundaries: the developer machine, and Aperture inside it |
| Arrow label | The purpose, and the protocol where one applies |
