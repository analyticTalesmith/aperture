// The label command (card C004): shows a run's trials one at a time in a
// seeded, shuffled order, asks yes or no per sub-check, and writes label.json.
// The terminal is passed in, so the whole session runs in tests with a
// scripted person.

import { join } from 'node:path';
import { firstUnlabelled, labelOrder, parseYesNo, renderView, sessionSeed } from '../analysis/label.ts';
import { judgmentChecks } from '../analysis/scorers/index.ts';
import type { Label, Story } from '../core/types.ts';
import { labellableTrials, readLabel, readTrialToLabel, writeLabel } from '../io/labels.ts';

export type Terminal = {
  ask: (question: string) => Promise<string>;
  print: (text: string) => void;
  // A fresh seed, used only when the run has no labels yet.
  newSeed: () => number;
  now: () => string;
};

const stop = 'q';

export async function labelRun(runDir: string, terminal: Terminal, stories: ReadonlyMap<string, Story>): Promise<number> {
  const trials = labellableTrials(runDir);
  if (trials.length === 0) {
    terminal.print(`No trials to label in ${runDir}.`);
    return 1;
  }
  const existing = new Map(trials.flatMap((trial) => [readLabel(join(runDir, trial))].flatMap((label) => (label ? [[trial, label]] : []))));
  const seed = sessionSeed([...existing.values()]) ?? terminal.newSeed();
  const order = labelOrder(trials, seed);
  const labelled = new Set(existing.keys());
  const start = firstUnlabelled(order, labelled);
  if (start < 0) {
    terminal.print(`All ${order.length} trials are labelled.`);
    return 0;
  }
  terminal.print(`${labelled.size} of ${order.length} trials labelled. Answer y or n; type ${stop} at any question to stop.\n`);
  for (const [index, trial] of order.entries()) {
    if (index < start || labelled.has(trial)) continue;
    const dir = join(runDir, trial);
    const { story, item, repeat, view } = readTrialToLabel(dir, stories);
    const asked = judgmentChecks(story, item);
    if (!asked) throw new Error(`Story ${story} has no scorer, so it has no sub-checks to label.`);
    terminal.print(renderView(view, index + 1, order.length));
    if (asked.length === 0)
      terminal.print('Nothing to judge here: every check on this trial is mechanical. Leave a note if the criteria look wrong.');
    const checks: Label['checks'] = [];
    for (const name of asked) {
      let answer: boolean | null = null;
      while (answer === null) {
        const typed = await terminal.ask(`${name}? [y/n] `);
        if (typed.trim().toLowerCase() === stop) {
          terminal.print(`Stopped. ${labelled.size} of ${order.length} trials labelled; this trial was not saved.`);
          return 0;
        }
        answer = parseYesNo(typed);
      }
      checks.push({ name, passed: answer });
    }
    const note = (await terminal.ask(`Note (optional, Enter to skip, ${stop} to stop): `)).trim();
    if (note.toLowerCase() === stop) {
      terminal.print(`Stopped. ${labelled.size} of ${order.length} trials labelled; this trial was not saved.`);
      return 0;
    }
    const label: Label = { story, item: item.id, repeat, checks, seed, position: index + 1, labelledAt: terminal.now(), labeller: 'owner' };
    writeLabel(dir, note === '' ? label : { ...label, note });
    labelled.add(trial);
  }
  terminal.print(`All ${order.length} trials are labelled.`);
  return 0;
}
