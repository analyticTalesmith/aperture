# 0001. No runtime dependencies

Status: accepted
Date: 2026-03-02

## Decision

textkit has no runtime dependencies. Everything it does uses JavaScript and Node's built-ins only.

## Why

textkit is copied into small sites and serverless functions, where install size and supply-chain risk matter more than saving a few lines. Every helper here is small enough to write by hand.

## Consequences

- A helper that would need a package is written by hand, or not added.
- Revisit if a helper ever needs data too large to keep by hand.
