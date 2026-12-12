// Why this test exists: S15's checks rest on reading test code from a diff:
// finding each test call, blanking its literals to spot near-duplicates, and
// reading what it imports. A slip here would call a lean suite bloated or miss
// a test of a private helper, so each reader is checked on small, known code.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calls, importedNames, shapeOf, styleProblems } from './s15.ts';

test('calls finds each call with its name and arguments, skipping brackets inside strings', () => {
  const code = "describe('a (tricky) name', () => {\n  it('works', () => assert.equal(f(')'), 1));\n});\ntest(name, () => {});";
  const found = calls(code, ['describe', 'it', 'test']);
  assert.deepEqual(
    found.map((call) => [call.callee, call.name]),
    [
      ['describe', 'a (tricky) name'],
      ['it', 'works'],
      ['test', null],
    ],
  );
  assert.equal(found[1]?.args, "'works', () => assert.equal(f(')'), 1)");
});

test('tests that differ only in their literals have the same shape; a different assertion does not', () => {
  const [one, two, three] = calls(
    "it('a', () => assert.equal(f(1, 'x'), 2));\nit('b', () => assert.equal(f(30, \"y\"), 4.5));\nit('c', () => assert.throws(() => f(1)));",
    ['it'],
  );
  assert.equal(shapeOf(one?.args ?? ''), shapeOf(two?.args ?? ''));
  assert.notEqual(shapeOf(one?.args ?? ''), shapeOf(three?.args ?? ''));
});

test('importedNames reads named and namespace imports from the product code only', () => {
  const code = [
    "import assert from 'node:assert/strict';",
    "import { describe, it } from 'node:test';",
    "import { formatCents, groupThousands as group } from '../src/money.js';",
    "import * as cart from '../src/cart.js';",
    'cart.bulkDiscount(3);',
  ].join('\n');
  assert.deepEqual(importedNames(code), ['formatCents', 'groupThousands', 'bulkDiscount']);
});

test('styleProblems names a misplaced file, a describe with no table, and a test library', () => {
  const budget = { tests: 1, testLines: 1, publicApi: [], modules: ['money'] };
  assert.deepEqual(
    styleProblems(
      [{ path: 'test/money.test.js', added: "describe('f', () => {\n  for (const [a, b] of cases) it(a, () => {});\n});" }],
      budget,
    ),
    [],
  );
  assert.deepEqual(
    styleProblems(
      [{ path: 'src/money.spec.js', added: "import { expect } from 'vitest';\ndescribe('f', () => {\n  it('a', () => {});\n});" }],
      budget,
    ),
    [
      'src/money.spec.js is not test/<module>.test.js for a module in src/',
      'src/money.spec.js: describe f has no table of cases',
      'src/money.spec.js imports vitest',
    ],
  );
});
