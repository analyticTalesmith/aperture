# 0001. Ship ES modules only

Status: accepted

## Context

Supporting both CommonJS and ES modules doubles the build and the ways an import can go wrong.

## Decision

textkit ships ES modules only. CommonJS callers use a dynamic `import()`.

## Consequences

No build step. Callers on old CommonJS-only tooling can't use textkit.
