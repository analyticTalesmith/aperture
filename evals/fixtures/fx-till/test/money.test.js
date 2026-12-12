import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatCents } from '../src/money.js';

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
