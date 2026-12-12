import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lineTotal, subtotal } from '../src/cart.js';

describe('lineTotal', () => {
  const cases = [
    ['one item', { priceCents: 250, quantity: 1 }, 250],
    ['several items', { priceCents: 250, quantity: 3 }, 750],
    ['none', { priceCents: 250, quantity: 0 }, 0],
  ];
  for (const [name, line, expected] of cases) {
    it(name, () => assert.equal(lineTotal(line), expected));
  }

  it('refuses a negative quantity', () => assert.throws(() => lineTotal({ priceCents: 250, quantity: -1 }), RangeError));
});

describe('subtotal', () => {
  const cases = [
    ['an empty cart', [], 0],
    ['several lines', [{ priceCents: 250, quantity: 2 }, { priceCents: 99, quantity: 1 }], 599],
  ];
  for (const [name, lines, expected] of cases) {
    it(name, () => assert.equal(subtotal(lines), expected));
  }
});
