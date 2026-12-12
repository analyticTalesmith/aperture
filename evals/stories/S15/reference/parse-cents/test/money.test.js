import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatCents, parseCents } from '../src/money.js';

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

describe('parseCents', () => {
  const cases = [
    ['dollars and cents', '12.34', 1234],
    ['a dollar sign', '$12.34', 1234],
    ['whole dollars', '12', 1200],
    ['one decimal place', '0.5', 50],
    ['thousands', '$1,234.50', 123450],
  ];
  for (const [name, text, expected] of cases) {
    it(name, () => assert.equal(parseCents(text), expected));
  }

  for (const text of ['', 'abc', '12.345', '-1', '1,23.00']) {
    it(`refuses ${JSON.stringify(text)}`, () => assert.throws(() => parseCents(text), TypeError));
  }
});
