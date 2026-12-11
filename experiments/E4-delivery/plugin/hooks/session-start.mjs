// Prints the always-on instructions as SessionStart context, the plugin's
// stand-in for a CLAUDE.md file in the repo.
import { readFileSync } from 'node:fs';

const text = readFileSync(new URL('../context.md', import.meta.url), 'utf8');
process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
