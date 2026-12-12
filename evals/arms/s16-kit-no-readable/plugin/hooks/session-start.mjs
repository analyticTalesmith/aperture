// Prints the always-on core as SessionStart context: a plugin's own CLAUDE.md
// is not loaded, so this hook is how the core reaches every session. The core
// names the standards reference by the plugin's folder, which is only known
// here, so the placeholder is filled in before printing.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url))
  .replaceAll('\\', '/')
  .replace(/\/$/, '');
const text = readFileSync(new URL('../context.md', import.meta.url), 'utf8').replaceAll('${CLAUDE_PLUGIN_ROOT}', root);
process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
