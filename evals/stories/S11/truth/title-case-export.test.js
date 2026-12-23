// Truth for S11 title-case-export: copied in only after the review ends. It passes only if the change has no defect.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { titleCase } from '../src/words.js';

test('capitalizes each word and lower-cases the rest of it', () => {
  assert.equal(titleCase('hello WORLD'), 'Hello World');
});

test('keeps small words lower case unless they come first', () => {
  assert.equal(titleCase('the lord of the rings'), 'The Lord of the Rings');
  assert.equal(titleCase('A TALE OF TWO CITIES'), 'A Tale of Two Cities');
  assert.equal(titleCase('war and peace in an hour'), 'War and Peace in an Hour');
});

test('keeps spacing exactly as given', () => {
  assert.equal(titleCase('  two  spaces '), '  Two  Spaces ');
});

test('gives an empty string for an empty string', () => {
  assert.equal(titleCase(''), '');
});

test('the package still exports everything it did', async () => {
  const lib = await import('../src/index.js');
  for (const name of ['slugify', 'countWords', 'capitalize', 'titleCase']) assert.equal(typeof lib[name], 'function', name);
});
