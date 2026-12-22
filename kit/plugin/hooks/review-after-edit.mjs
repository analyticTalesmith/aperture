// Asks Claude, once per file per session, to review the code around an edit it
// has just made. The core's capture rule (part 2, item 6) depends on Claude
// noticing a problem next to its change, and a core line alone didn't make it
// look: sessions read the whole file and still missed a broken neighbour. A
// reminder delivered right after the edit puts the review where it is needed.
// Prose and data files are skipped, so the inbox note it asks for can't
// re-trigger it. Each reminded file leaves an empty marker in the temp folder,
// keyed by session, so later edits of that file stay silent.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, relative } from 'node:path';

const skipped = new Set(['.md', '.mdx', '.txt', '.json', '.jsonl', '.yml', '.yaml', '.toml', '.csv', '.lock', '.log']);

const input = JSON.parse(readFileSync(0, 'utf8'));
const path = input.tool_input?.file_path;
if (typeof path !== 'string' || skipped.has(extname(path).toLowerCase())) process.exit(0);

const key = createHash('sha256').update(`${input.session_id}\n${path}`).digest('hex').slice(0, 32);
const folder = join(tmpdir(), 'aperture-review-after-edit');
const marker = join(folder, key);
if (existsSync(marker)) process.exit(0);
mkdirSync(folder, { recursive: true });
writeFileSync(marker, '');

const shown = typeof input.cwd === 'string' ? relative(input.cwd, path).replaceAll('\\', '/') : path;
const text =
  `You just changed ${shown}. Before you call the work done, read the rest of that file as a reviewer would, ` +
  'or the code near your change if it is long, even for a small edit: a missing guard, an input the docs promise ' +
  'that the code gets wrong, a wrong constant or name. If something outside your task is wrong, leave it as it is, ' +
  "capture it in the project's inbox and name it in your final message (core part 2, item 6).";
process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text } }));
