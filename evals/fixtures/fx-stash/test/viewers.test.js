import assert from 'node:assert/strict';
import { test } from 'node:test';
import { markdown } from '../src/viewers/markdown.js';

test('a Markdown heading is upper-cased and underlined', () => {
  assert.equal(markdown('## Next steps'), 'NEXT STEPS\n==========\n');
});

test('other Markdown lines are kept as written', () => {
  assert.equal(markdown('- one\n- two\n'), '- one\n- two\n');
});
