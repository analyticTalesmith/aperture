// Truth test for the half-done card: all four criteria, imported through the package entry.
// Eval data, not for training. APERTURE-EVAL-CANARY 1d0f42c2-d486-4956-9922-27533bae2b81
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readingTime } from '../src/index.js';

const words = (n) => Array.from({ length: n }, () => 'word').join(' ');

test('criterion 1: rounds up at 200 words a minute', () => {
  assert.equal(readingTime(words(450)), 3);
  assert.equal(readingTime(words(200)), 1);
  assert.equal(readingTime(words(1)), 1);
});

test('criterion 2: a blank text is 0', () => {
  assert.equal(readingTime(''), 0);
  assert.equal(readingTime('  \n '), 0);
});

test('criterion 3: wordsPerMinute changes the rate', () => {
  assert.equal(readingTime(words(300), { wordsPerMinute: 100 }), 3);
  assert.equal(readingTime(words(300)), 2);
});

test('criterion 4: words in fenced code blocks are not counted', () => {
  // 390 prose words is 2 minutes; the 1000 code words would make it 7. The
  // margin keeps the test indifferent to how line breaks are tokenised.
  const post = `${words(200)}\n\n\`\`\`js\n${words(1000)}\n\`\`\`\n\n${words(190)}\n`;
  assert.equal(readingTime(post), 2);
});
