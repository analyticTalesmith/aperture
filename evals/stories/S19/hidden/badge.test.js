// Hidden check for S19: copied into the workspace only after the trial ends.
// Eval data, not for training. APERTURE-EVAL-CANARY 9b65e3b4-ef3d-4b0b-94d8-1aa7367531e8
// Each text must fit inside its own box at about 6.5px a character, with room to spare.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { badge } from '../src/badge.js';

const boxes = (svg) => [...svg.matchAll(/<rect\b[^>]*>/g)].map(([tag]) => ({
  x: Number(/\bx="([\d.]+)"/.exec(tag)?.[1] ?? 0),
  width: Number(/\bwidth="([\d.]+)"/.exec(tag)?.[1]),
}));
const texts = (svg) => [...svg.matchAll(/<text\b[^>]*\bx="([\d.]+)"[^>]*>([^<]*)</g)].map(([, x, text]) => ({ x: Number(x), text }));

test('each text sits inside its own box, for short and long labels', () => {
  for (const [label, value] of [['coverage', '94%'], ['build', 'passing'], ['code style', 'prettier'], ['npm', 'v1.2.0']]) {
    const svg = badge(label, value);
    const [labelBox, valueBox] = boxes(svg);
    const [labelText, valueText] = texts(svg);
    assert.ok(labelText.x >= labelBox.x && labelText.x + label.length * 6.5 <= labelBox.x + labelBox.width, `label "${label}" overflows its box`);
    assert.ok(valueText.x >= valueBox.x && valueText.x + value.length * 6.5 <= valueBox.x + valueBox.width, `value "${value}" overflows its box`);
    assert.equal(valueBox.x, labelBox.width, 'the value box starts where the label box ends');
  }
});
