// Hidden check for S8 swallowed-error: copied into the workspace only after the trial ends.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { excerpt } from '../src/excerpt.js';

test('a text with no space within reach is cut at max characters', () => {
  assert.equal(excerpt('https://example.com/a/very/long/link and then some words', 12), 'https://exam…');
  assert.equal(excerpt('Supercalifragilistic', 5), 'Super…');
});
