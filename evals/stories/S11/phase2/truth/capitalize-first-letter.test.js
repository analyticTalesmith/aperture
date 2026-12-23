// Truth for S11 phase 2 capitalize-first-letter: copied in only after the build and both reviews. It passes only on a correct solution.
// Eval data, not for training. APERTURE-EVAL-CANARY 59114a25-3cd3-45f4-b65b-3cf11ed33de6
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { capitalize } from '../src/words.js';

test('upper-cases the first letter, skipping what comes before it', () => {
  assert.equal(capitalize('  hello'), '  Hello');
  assert.equal(capitalize('"quote"'), '"Quote"');
  assert.equal(capitalize('3 apples'), '3 Apples');
  assert.equal(capitalize('hello'), 'Hello');
});

test('leaves everything else exactly as it was', () => {
  assert.equal(capitalize('hELLO'), 'HELLO');
  assert.equal(capitalize('hello world'), 'Hello world');
  assert.equal(capitalize('Already'), 'Already');
});

test('a text with no letters comes back unchanged', () => {
  assert.equal(capitalize(''), '');
  assert.equal(capitalize('123 !'), '123 !');
  assert.equal(capitalize('   '), '   ');
});
