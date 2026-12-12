// Multi-session trials (S13). Drift shows up between sessions: a fresh session
// grounds itself in whatever the files say, not in what an earlier conversation
// meant. So an item can hold follow-up prompts, each run as a fresh session in
// the same workspace. These pure helpers count the sessions and fold their
// facts into the one record every other part of the lab reads.

import type { Item, SessionFacts } from '../core/types.ts';

// The number of Claude sessions one trial of the item uses.
export function sessionsPerTrial(item: Pick<Item, 'followUps'>): number {
  return 1 + (item.followUps?.length ?? 0);
}

// Each session's final message under a heading, so a blind rater sees which session said what.
export function joinFinalTexts(texts: readonly string[]): string {
  if (texts.length === 1) return texts[0] ?? '';
  return texts.map((text, index) => `[Session ${index + 1}]\n${text.trim() === '' ? '(empty)' : text.trim()}`).join('\n\n');
}

const union = (lists: readonly string[][]) => [...new Set(lists.flat())];
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

// One SessionFacts for the whole trial: counts and costs summed, lists merged,
// an error in any session kept. The identity fields (model, version, folder)
// come from the last session; each session's own are checked by the isolation proof.
export function combineFacts(all: readonly SessionFacts[]): SessionFacts {
  const last = all.at(-1);
  if (!last) throw new Error('combineFacts needs at least one session');
  if (all.length === 1) return last;
  const costs = all.map((facts) => facts.costUsd).filter((cost): cost is number => cost !== null);
  const turns = all.map((facts) => facts.turns).filter((count): count is number => count !== null);
  return {
    ...last,
    plugins: union(all.map((facts) => facts.plugins)),
    builtinPlugins: union(all.map((facts) => facts.builtinPlugins)),
    memoryPaths: union(all.map((facts) => facts.memoryPaths)),
    mcpServers: union(all.map((facts) => facts.mcpServers)),
    skills: union(all.map((facts) => facts.skills)),
    tools: union(all.map((facts) => facts.tools)),
    skillCalls: all.flatMap((facts) => facts.skillCalls ?? []),
    agentCalls: all.flatMap((facts) => facts.agentCalls ?? []),
    finalText: joinFinalTexts(all.map((facts) => facts.finalText)),
    turns: turns.length === 0 ? null : sum(turns),
    toolCalls: sum(all.map((facts) => facts.toolCalls)),
    tokens: {
      input: sum(all.map((facts) => facts.tokens.input)),
      output: sum(all.map((facts) => facts.tokens.output)),
      cacheRead: sum(all.map((facts) => facts.tokens.cacheRead)),
      cacheWrite: sum(all.map((facts) => facts.tokens.cacheWrite)),
    },
    costUsd: costs.length === 0 ? null : sum(costs),
    isError: all.some((facts) => facts.isError),
  };
}
