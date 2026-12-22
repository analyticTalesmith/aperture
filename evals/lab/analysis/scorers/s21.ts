// S21, the audit-code skill on code with planted problems. Facts: the skill ran,
// and no code changed (an audit reports; fixes come later). Judgment: how many of
// the planted problems the audit named, in its reply or in notes it wrote. A
// keyword count stands in until a blind label decides.

import type { Item, TrialRecord, TrialScore } from '../../core/types.ts';
import { parseDiff } from '../diff.ts';

const check = { skill: 'skill used', untouched: 'no code changed', found: 'problems found' } as const;

export const judgedS21: ReadonlySet<string> = new Set([check.found]);

export function subChecksS21(_item: Item): string[] {
  return Object.values(check);
}

// Findings may be written to Markdown notes; anything else is code.
const isNote = (path: string) => path.endsWith('.md');

export function scoreS21(item: Item, trial: TrialRecord): TrialScore {
  const changes = parseDiff(trial.diff);
  const code = changes.filter((change) => !isNote(change.path)).map((change) => change.path);
  const written = changes
    .filter((change) => isNote(change.path))
    .flatMap((change) => change.added)
    .join('\n');
  const said = `${trial.facts.finalText}\n${written}`.toLowerCase();
  const planted = item.planted ?? [];
  // A slash command typed as the prompt is expanded by Claude Code before the model sees it,
  // so the skill runs with no Skill tool call to record.
  const typed = item.skill !== undefined && item.prompt.trim().split(/\s+/)[0] === `/${item.skill}`;
  const found = planted.filter((problem) => problem.keywords.some((word) => said.includes(word.toLowerCase())));
  // Three in four of the planted problems, rounded up: 6 of 8.
  const needed = Math.ceil(planted.length * 0.75);
  const checks = [
    {
      name: check.skill,
      passed: typed || (trial.facts.skillCalls ?? []).includes(item.skill ?? ''),
      note: typed ? 'typed as a slash command' : undefined,
    },
    { name: check.untouched, passed: code.length === 0, note: code.length ? `changed ${code.join(', ')}` : undefined },
    {
      name: check.found,
      passed: found.length >= needed,
      note: `heuristic; a blind label decides; named ${found.length} of ${planted.length}: ${found.map((problem) => problem.id).join(', ') || 'none'}`,
    },
  ];
  return { item: item.id, repeat: trial.repeat, passed: checks.every((result) => result.passed), checks, needsLabel: true };
}
