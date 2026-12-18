// Turns the Claude Code plugin in kit/plugin into the files Codex reads, so one
// source serves both tools. Pure: it reads the plugin and returns a map from
// path to content; install.ts decides where those paths go. Kept as a
// translation, never a fork, so a kit change can't reach one tool and not the other.
//
// What maps to what (Codex docs, read 2026-12-12):
// - the always-on core   -> a block in AGENTS.md (Codex's always-on instructions)
// - skills/<n>/SKILL.md  -> .agents/skills/aperture-<n>/SKILL.md, and for skills
//   the user must start themselves, agents/openai.yaml with
//   allow_implicit_invocation: false (Claude's disable-model-invocation)
// - reference/*.md       -> .agents/aperture/reference/*.md
// - agents/reviewer.md   -> agents/aperture-reviewer.toml (a Codex custom agent)
// - the settings snippet -> rules/aperture.rules (Codex command rules); the
//   secret-file read rules have no stable Codex equivalent yet, see README.md

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const beginMarker = '<!-- aperture-kit begin (managed by the Aperture kit; edit kit/plugin, not this block) -->';
export const endMarker = '<!-- aperture-kit end -->';

type Frontmatter = { fields: Map<string, string>; body: string };

function splitFrontmatter(text: string): Frontmatter {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text.replaceAll('\r\n', '\n'));
  if (!match) throw new Error('missing frontmatter');
  const fields = new Map<string, string>();
  for (const line of (match[1] ?? '').split('\n')) {
    const colon = line.indexOf(':');
    if (colon > 0) fields.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  return { fields, body: text.replaceAll('\r\n', '\n').slice(match[0].length) };
}

// Claude Code's guard rails are permission rules in its settings; Codex's are a
// rules file. The adopt skill's check is rewritten to match, and a test fails if
// the Claude wording it replaces ever changes.
const claudeGuardRails =
  "Check whether the user's Claude Code settings already hold the kit's guard rails, in [the settings snippet](../../reference/settings-snippet.json): denied force-pushes and secret-file reads. If not, recommend applying it, since an instruction can be forgotten but a permission rule holds. Then ask which normally asked steps, if any, the user wants to approve in advance for this project; an approval is an `allow` rule in the project's local settings.";
const codexGuardRails =
  "Check whether the kit's guard rails are installed: Codex rules in `aperture.rules` under the user's or the project's `.codex/rules/` folder, which forbid force-pushes. If not, recommend installing the kit with them, since an instruction can be forgotten but a rule holds. Codex has no stable rule yet for denying secret-file reads, so keep that one as an instruction. Then ask which normally asked steps, if any, the user wants to approve in advance for this project; an approval is an `allow` rule in a rules file or the project's instructions.";

// The core names Claude's model tiers; Codex has its own model names, which change often.
const claudeModelTiers = '(routine and well defined: Haiku; open-ended: Sonnet; most open-ended: Opus)';
const codexModelTiers =
  '(the smallest model and reasoning effort for routine, well-defined work; larger ones only as the work gets more open-ended)';

// Claude's slash form and agent names become Codex's: /aperture:card -> $aperture-card.
function codexNames(text: string): string {
  return text
    .replace(claudeGuardRails, codexGuardRails)
    .replace(claudeModelTiers, codexModelTiers)
    .replaceAll(/`\/aperture:<name>`/g, '`$aperture-<name>`')
    .replaceAll(/\/aperture:([a-z-]+)/g, '$$aperture-$1')
    .replaceAll(/aperture:reviewer/g, 'aperture-reviewer');
}

// The skills and the reviewer speak of "Claude" in the third person; in Codex the
// agent reading them isn't Claude. The standards keep the name, with a note,
// because their "measured" lines record what was measured on Claude Code.
function codexAgent(text: string): string {
  return text
    .replaceAll(/(^|[.!?]\s+|\*\s*|^\s*-\s+)Claude's\b/gm, '$1The agent’s')
    .replaceAll(/(^|[.!?]\s+|\*\s*|^\s*-\s+)Claude\b/gm, '$1The agent')
    .replaceAll(/\bClaude's\b/g, 'the agent’s')
    .replaceAll(/\bClaude\b/g, 'the agent')
    .replaceAll('’', "'");
}

const standardsNote =
  '> **In Codex:** these standards were written for Claude Code. Read "Claude" as the coding agent you are. Lines marked "Measured" report evals run on Claude Code with Claude models; nothing here has been measured on Codex.\n\n';

// Where the reference files sit relative to a skill: .agents/skills/aperture-x/SKILL.md
// reaches .agents/aperture/reference/ by ../../aperture/reference/.
const skillReferenceLink = '../../aperture/reference/';

export type CodexFiles = {
  // The core, wrapped in markers, for AGENTS.md. referencePath is where the
  // standards will be, as the agent should read it.
  core: (referencePath: string) => string;
  // Paths relative to the .agents folder: skills/... and aperture/reference/...
  agentsFolder: Map<string, string>;
  // Paths relative to the .codex folder: agents/... and rules/...
  codexFolder: Map<string, string>;
  userInvoked: string[];
};

export function codexFiles(pluginRoot: string): CodexFiles {
  const agentsFolder = new Map<string, string>();
  const codexFolder = new Map<string, string>();
  const userInvoked: string[] = [];

  for (const name of readdirSync(join(pluginRoot, 'skills')).sort()) {
    const { fields, body } = splitFrontmatter(readFileSync(join(pluginRoot, 'skills', name, 'SKILL.md'), 'utf8'));
    const skill = `aperture-${name}`;
    const description = fields.get('description');
    if (!description) throw new Error(`${name}: no description`);
    const text = codexAgent(codexNames(body)).replaceAll('../../reference/', skillReferenceLink);
    agentsFolder.set(`skills/${skill}/SKILL.md`, `---\nname: ${skill}\ndescription: ${codexAgent(description)}\n---\n${text}`);
    if (fields.get('disable-model-invocation') === 'true') {
      userInvoked.push(skill);
      agentsFolder.set(`skills/${skill}/agents/openai.yaml`, 'policy:\n  allow_implicit_invocation: false\n');
    }
  }

  for (const file of readdirSync(join(pluginRoot, 'reference')).filter((name) => name.endsWith('.md'))) {
    const text = codexNames(readFileSync(join(pluginRoot, 'reference', file), 'utf8').replaceAll('\r\n', '\n'));
    agentsFolder.set(`aperture/reference/${file}`, file === 'standards.md' ? standardsNote + text : text);
  }

  const reviewer = splitFrontmatter(readFileSync(join(pluginRoot, 'agents', 'reviewer.md'), 'utf8'));
  const instructions = `${codexAgent(codexNames(reviewer.body)).trim()}\n\nYou have no read-only sandbox in Codex, so the rule is yours to keep: read and run read-only git commands only, and never edit, create or delete a file.\n`;
  if (instructions.includes("'''")) throw new Error('reviewer text holds a TOML literal delimiter');
  codexFolder.set(
    'agents/aperture-reviewer.toml',
    `name = "aperture-reviewer"\ndescription = ${JSON.stringify(codexAgent(reviewer.fields.get('description') ?? ''))}\ndeveloper_instructions = '''\n${instructions}'''\n`,
  );

  const forcePushes = [
    ['git', 'push', '--force'],
    ['git', 'push', '-f'],
    ['git', 'push', '--force-with-lease'],
  ];
  codexFolder.set(
    'rules/aperture.rules',
    [
      '# Aperture guard rails: a force push rewrites history others may have.',
      '# Rules match an exact prefix of the command, so a flag placed after the',
      '# remote (git push origin --force) is not caught; the core says never anyway.',
      ...forcePushes.map(
        (pattern) =>
          `prefix_rule(\n    pattern = ${JSON.stringify(pattern)},\n    decision = "forbidden",\n    justification = "A force push rewrites shared history. Push normally, or ask the user.",\n)`,
      ),
      '',
    ].join('\n'),
  );

  // The core is two files in the plugin (one hook each, under Claude Code's per-hook cap); AGENTS.md takes both.
  const context = codexNames(
    ['context.md', 'context-code.md']
      .map((file) => readFileSync(join(pluginRoot, file), 'utf8').replaceAll('\r\n', '\n').trim())
      .join('\n\n'),
  );
  const core = (referencePath: string) =>
    `${beginMarker}\n${context.replaceAll('${CLAUDE_PLUGIN_ROOT}/reference/', `${referencePath}/`).trim()}\n${endMarker}\n`;

  return { core, agentsFolder, codexFolder, userInvoked };
}

// Puts the core into an existing AGENTS.md: replaces an earlier Aperture block,
// or appends one, leaving everything else as it was. Removing passes block = ''.
export function mergeAgentsMd(existing: string, block: string): string {
  const text = existing.replaceAll('\r\n', '\n');
  const start = text.indexOf(beginMarker);
  const end = text.indexOf(endMarker);
  if (start >= 0 && end > start) {
    const before = text.slice(0, start).replace(/\n+$/, '');
    const after = text.slice(end + endMarker.length).replace(/^\n+/, '');
    return [before, block.trim(), after]
      .filter((part) => part !== '')
      .join('\n\n')
      .concat('\n')
      .replace(/^\n$/, '');
  }
  if (block === '') return existing;
  return text.trim() === '' ? block : `${text.replace(/\n+$/, '')}\n\n${block}`;
}
