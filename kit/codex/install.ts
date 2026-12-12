// Installs the Aperture kit for Codex, for one user or one repository.
//
//   node kit/codex/install.ts user            show what it would write for you
//   node kit/codex/install.ts user --apply    write it
//   node kit/codex/install.ts <repo> --apply  write it into one repository
//   add --uninstall to remove exactly what it wrote
//
// It shows the plan first and writes nothing without --apply, because these are
// your Codex settings. It only touches files it owns: the aperture-* skills, the
// aperture reference folder, the aperture reviewer and rules files, and the
// marked Aperture block in AGENTS.md. The rest of AGENTS.md is left as it was.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { codexFiles, mergeAgentsMd } from './adapter.ts';

type Target = { agentsDir: string; codexDir: string; agentsMd: string; referencePath: string };

function target(where: string): Target {
  if (where === 'user') {
    const codexDir = process.env.CODEX_HOME ?? join(homedir(), '.codex');
    const agentsDir = join(homedir(), '.agents');
    return {
      agentsDir,
      codexDir,
      agentsMd: join(codexDir, 'AGENTS.md'),
      referencePath: join(agentsDir, 'aperture', 'reference').replaceAll('\\', '/'),
    };
  }
  const repo = resolve(where);
  if (!existsSync(join(repo, '.git'))) throw new Error(`${where} is not a repository root`);
  return {
    agentsDir: join(repo, '.agents'),
    codexDir: join(repo, '.codex'),
    agentsMd: join(repo, 'AGENTS.md'),
    referencePath: '.agents/aperture/reference',
  };
}

function main(args: string[]): void {
  const where = args.find((arg) => !arg.startsWith('--'));
  if (!where) throw new Error('say where: user, or a repository path');
  const apply = args.includes('--apply');
  const uninstall = args.includes('--uninstall');
  const place = target(where);
  const files = codexFiles(join(import.meta.dirname, '..', 'plugin'));

  const writes = new Map<string, string>();
  for (const [path, text] of files.agentsFolder) writes.set(join(place.agentsDir, path), text);
  for (const [path, text] of files.codexFolder) writes.set(join(place.codexDir, path), text);
  const existing = existsSync(place.agentsMd) ? readFileSync(place.agentsMd, 'utf8') : '';
  const agentsMd = mergeAgentsMd(existing, uninstall ? '' : files.core(place.referencePath));

  const owned = [
    ...[...files.agentsFolder.keys()]
      .filter((path) => path.startsWith('skills/'))
      .map((path) => join(place.agentsDir, ...path.split('/').slice(0, 2))),
    join(place.agentsDir, 'aperture'),
    ...[...files.codexFolder.keys()].map((path) => join(place.codexDir, path)),
  ];

  if (uninstall) {
    const present = [...new Set(owned)].filter((path) => existsSync(path));
    console.log(`${apply ? 'Removing' : 'Would remove'}:\n${present.map((path) => `  ${path}`).join('\n') || '  nothing'}`);
    console.log(`${apply ? 'Removing' : 'Would remove'} the Aperture block from ${place.agentsMd}`);
    if (!apply) {
      console.log('\nNothing changed. Add --apply to do it.');
      return;
    }
    for (const path of present) rmSync(path, { recursive: true, force: true });
    if (existsSync(place.agentsMd)) writeFileSync(place.agentsMd, agentsMd);
    console.log('Done.');
    return;
  }

  console.log(`${apply ? 'Writing' : 'Would write'} ${writes.size} files under ${place.agentsDir} and ${place.codexDir}`);
  console.log(
    `${apply ? 'Adding' : 'Would add'} the Aperture core (${files.core(place.referencePath).length} characters) to ${place.agentsMd}`,
  );
  console.log(`Skills the user starts with $name (not on their own): ${files.userInvoked.join(', ')}`);
  if (!apply) {
    console.log('\nNothing changed. Add --apply to do it.');
    return;
  }
  for (const [path, text] of writes) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  mkdirSync(dirname(place.agentsMd), { recursive: true });
  writeFileSync(place.agentsMd, agentsMd);
  console.log('Done. Start a new Codex session to load it.');
}

main(process.argv.slice(2));
