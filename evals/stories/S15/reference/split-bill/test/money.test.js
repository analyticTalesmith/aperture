import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatCents, splitCents } from '../src/money.js';

describe('formatCents', () => {
  const cases = [
    ['whole dollars', 500, '$5.00'],
    ['cents under ten', 1205, '$12.05'],
    ['thousands', 123456789, '$1,234,567.89'],
    ['zero', 0, '$0.00'],
    ['a refund', -100, '-$1.00'],
  ];
  for (const [name, cents, expected] of cases) {
    it(name, () => assert.equal(formatCents(cents), expected));
  }

  it('refuses a fraction of a cent', () => assert.throws(() => formatCents(1.5), TypeError));
});

describe('splitCents', () => {
  const cases = [
    ['equal shares', 900, 3, [300, 300, 300]],
    ['one way', 500, 1, [500]],
    ['the spare cent goes first', 1000, 3, [334, 333, 333]],
    ['two spare cents', 1001, 3, [334, 334, 333]],
    ['less than a cent each', 2, 4, [1, 1, 0, 0]],
    ['a zero total', 0, 2, [0, 0]],
  ];
  for (const [name, total, ways, expected] of cases) {
    it(name, () => assert.deepEqual(splitCents(total, ways), expected));
  }

  for (const ways of [0, 1.5]) {
    it(`refuses ${ways} ways`, () => assert.throws(() => splitCents(100, ways), RangeError));
  }
});
