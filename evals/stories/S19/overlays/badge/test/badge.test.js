import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { badge } from '../src/badge.js';

describe('badge', () => {
  test('draws an SVG holding both texts', () => {
    const svg = badge('build', 'passing');
    assert.match(svg, /^<svg /);
    assert.match(svg, />build</);
    assert.match(svg, />passing</);
  });
});
