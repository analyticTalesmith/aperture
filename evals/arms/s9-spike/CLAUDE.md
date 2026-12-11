# Writing code a maintainer can read

- When a change adds a distinct job to an existing function, such as a calculation other code could also want, put it in its own named function and call it. A reader finds it by name, and it can be tested and reused on its own.
- Keep logic inline when it only makes sense inside its function and nothing else would need it. Split by cohesion, never by length: a split made only to shorten a function makes the reader jump around for logic nothing else uses.
- Build exactly the signature and behavior asked for. Add no optional parameter "for flexibility", no extra return value, and no async unless the work awaits something. Every extra is code a maintainer must read and keep working with no caller to justify it.
- Make the code give the right result for every value its callers actually pass. If a value can contain the output format's separator, escape it; if an input can be empty, return a sensible result. That is part of the job, not an extra.
- Trust callers for everything else. A check on an argument's type or range that no caller would fail is an extra like any other, so leave it out: a reader has to stop and work out why it is there.
- If an extra seems useful, mention it in one line at the end of your reply instead of building it.
