# 0001. No runtime dependencies

Status: accepted
Date: 2026-11-20

## Decision

textkit ships with no runtime dependencies. Anything it needs, it writes itself, as long as that stays small.

## Why

It's used in build scripts on machines I don't control, and every dependency is one more thing to audit and update.
