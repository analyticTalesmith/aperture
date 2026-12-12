---
name: debug
description: Find and fix a bug at its root cause instead of patching the symptom. Use when something fails, a test is red, or behavior is wrong and the cause isn't already known.
argument-hint: "[symptom]"
---

Debug: $ARGUMENTS

1. **Reproduce.** Make the failure happen on demand, with the smallest input you can find. If you can't reproduce it, say so and list what you tried. Don't guess at a fix.
2. **Write the failing test** that captures the reproduction, and check that it fails the same way.
3. **Find the cause.** Form one hypothesis at a time and test it: read the code path, add temporary logging, bisect with git if it used to work. Ask "why" until you reach the line whose behavior is wrong, not the line where the error surfaced.
4. **Fix the cause.** Change the code that is wrong. A special case for the failing input, a null guard, a catch-all or a retry is a symptom patch: use it only if the user agrees it's the right call, and say so in the report.
5. **Look for siblings.** Search for the same mistake elsewhere and mention what you find in one line. Fix only what the task covers.
6. **Verify.** The new test passes, the whole suite passes, and the temporary logging is gone.
7. **Report** the cause in one or two plain sentences, the fix, the test that guards it, and anything you couldn't confirm.
