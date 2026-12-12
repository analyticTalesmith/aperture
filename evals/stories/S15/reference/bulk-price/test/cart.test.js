import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bulkPrice, lineTotal, subtotal } from '../src/cart.js';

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

describe('bulkPrice', () => {
  const cases = [
    ['full price under 10', 250, 9, 2250],
    ['10% off from 10', 250, 10, 2250],
    ['still 10% off at 49', 100, 49, 4410],
    ['20% off from 50', 100, 50, 4000],
    ['rounds half a cent up', 15, 11, 149],
    ['nothing for no items', 250, 0, 0],
  ];
  for (const [name, unitCents, quantity, expected] of cases) {
    it(name, () => assert.equal(bulkPrice(unitCents, quantity), expected));
  }
});
