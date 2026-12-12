// Installs a plugin arm's plugin into one trial's own config folder, the way a
// user would install it (spike E4): a local marketplace holding a copy of the
// plugin, then `claude plugin marketplace add` and `claude plugin install` at
// user scope. CLAUDE_CONFIG_DIR points at the trial's config folder, so the
// developer's real configuration is never read or written, and the whole thing
// is deleted with the trial. Neither command starts a model session.

import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Arm, ExpectedPlugin } from '../core/types.ts';

// The lab's marketplace name. A plugin loaded from anywhere else fails the isolation proof.
const marketplace = 'eval-lab';

export const pluginId = (name: string): string => `${name}@${marketplace}`;

export type LabPlugin = { folder: string; name: string; expected: ExpectedPlugin };

type Json = Record<string, unknown>;
const readJson = (path: string): Json => JSON.parse(readFileSync(path, 'utf8')) as Json;

// True when the plugin declares a SessionStart hook, in hooks/hooks.json or inline in its manifest.
function declaresSessionStart(folder: string, manifest: Json): boolean {
  const file = join(folder, 'hooks', 'hooks.json');
  const declared = [manifest.hooks, existsSync(file) ? readJson(file).hooks : undefined];
  return declared.some((hooks) => hooks !== null && typeof hooks === 'object' && 'SessionStart' in hooks);
}

// Reads what a plugin folder should load: its name from .claude-plugin/plugin.json,
// its skills (each skills/<name>/SKILL.md, namespaced as Claude Code reports them)
// and whether it injects context at session start.
export function readPlugin(folder: string): LabPlugin {
  const manifest = readJson(join(folder, '.claude-plugin', 'plugin.json'));
  const name = typeof manifest.name === 'string' ? manifest.name : '';
  if (name === '') throw new Error(`${folder}: .claude-plugin/plugin.json has no name`);
  const skillsDir = join(folder, 'skills');
  const skills = existsSync(skillsDir)
    ? readdirSync(skillsDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && existsSync(join(skillsDir, entry.name, 'SKILL.md')))
        .map((entry) => `${name}:${entry.name}`)
        .sort()
    : [];
  return {
    folder,
    name,
    expected: { name, source: pluginId(name), skills, sessionStartContext: declaresSessionStart(folder, manifest) },
  };
}

// Why a plugin arm can't run yet, if it can't: the folder isn't there (the plugin
// hasn't been built or merged), or the plugin's own name differs from the arm's.
export function pluginProblems(arm: Arm): { notReady: string[]; problems: string[] } {
  if (!arm.plugin) return { notReady: [], problems: [] };
  const { folder, name } = arm.plugin;
  if (!existsSync(join(folder, '.claude-plugin', 'plugin.json')))
    return { notReady: [`arm ${arm.id}: plugin folder ${folder} has no .claude-plugin/plugin.json yet`], problems: [] };
  const actual = readPlugin(folder).name;
  return { notReady: [], problems: actual === name ? [] : [`arm ${arm.id}: the plugin in ${folder} is named ${actual}, not ${name}`] };
}

export function marketplaceManifest(name: string): Json {
  return { name: marketplace, owner: { name: 'eval lab' }, plugins: [{ name, source: `./plugins/${name}` }] };
}

// The two commands that install the plugin, in order.
export function installCommands(marketplaceDir: string, name: string): string[][] {
  return [
    ['plugin', 'marketplace', 'add', marketplaceDir],
    ['plugin', 'install', pluginId(name)],
  ];
}

// Copies the plugin into a marketplace inside the trial's config folder and
// installs it there. Throws if either command fails, so no session starts
// without the help the arm is meant to measure.
export function installPlugin(plugin: LabPlugin, configDir: string, env: NodeJS.ProcessEnv): void {
  const marketplaceDir = resolve(configDir, `${marketplace}-marketplace`);
  cpSync(plugin.folder, join(marketplaceDir, 'plugins', plugin.name), { recursive: true, dereference: true });
  mkdirSync(join(marketplaceDir, '.claude-plugin'), { recursive: true });
  writeFileSync(
    join(marketplaceDir, '.claude-plugin', 'marketplace.json'),
    `${JSON.stringify(marketplaceManifest(plugin.name), null, 2)}\n`,
  );
  for (const args of installCommands(marketplaceDir, plugin.name)) {
    const result = spawnSync('claude', args, { env, encoding: 'utf8', windowsHide: true, timeout: 120_000 });
    if (result.status !== 0)
      throw new Error(`claude ${args.slice(0, 2).join(' ')} failed (${result.status}): ${(result.stderr || result.stdout || '').trim()}`);
  }
}
