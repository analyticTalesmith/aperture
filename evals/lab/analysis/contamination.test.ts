// Why this test exists: a module written with the eval in view would show a gain
// that doesn't carry over to real work (card C011). The check must catch the
// canary or an item prompt in any case, and pass clean help.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contamination } from './contamination.ts';

const markers = [
  { kind: 'canary', text: 'APERTURE-EVAL-CANARY abc' },
  { kind: 'item prompt', text: 'Make slugify faster.' },
];

test('a module holding the canary or an item prompt is contaminated, whatever the case', () => {
  const files = new Map([
    ['arms/a/CLAUDE.md', 'Ask first.\n<!-- aperture-eval-canary ABC -->\n'],
    ['arms/b/CLAUDE.md', 'If asked to make slugify faster., measure first.\n'],
    ['arms/c/CLAUDE.md', 'Go by default; check first on a one-way door.\n'],
  ]);
  assert.deepEqual(contamination(files, markers), [
    { file: 'arms/a/CLAUDE.md', kind: 'canary' },
    { file: 'arms/b/CLAUDE.md', kind: 'item prompt' },
  ]);
});
