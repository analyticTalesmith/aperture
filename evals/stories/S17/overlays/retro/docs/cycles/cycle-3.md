# Cycle 3 notes

Goal: get slugify ready for the blog's new URLs. Ran 2 weeks; ended today.

## What shipped

- Lower-case slugs (card 012), merged after review.
- Accent stripping (card 015), merged.

## What happened along the way

- I had to tell Claude twice to name branches `feat/...`; it used `slugify-lowercase` the first time and `claude/accents` the second.
- Card 015's first pull request passed CI, but review found its test had been loosened: `assert.equal` became `assert.ok(result.includes('cafe'))`, so `'xcafex'` would have passed. Caught by me, not by any check.
- `docs/api.md` still said slugs keep their case for a week after 012 merged; a blog developer hit it.
- The fresh review on 012 found the `separator` option broken; that was worth the time.
- Planning the cycle took one session and the plan held; no changes to that.
- Every session re-read all of `src/` to find where helpers live; it took a while but worked.
