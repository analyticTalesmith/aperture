# 0004. Five-star ratings

Status: accepted
Date: 2025-08-14

## Context

After four months of ratings out of ten, nobody could say what separated a 6 from a 7, and we rated the same book differently a month apart.

## Decision

A rating is a whole number of stars from 1 to 5. Existing ratings were converted by halving and rounding up, so a 9 or a 10 became 5 stars and an 8 became 4.

## Consequences

Coarser ratings, but ones we agree on. `rate` refuses anything outside 1 to 5.
