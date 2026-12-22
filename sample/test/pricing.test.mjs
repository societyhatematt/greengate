import test from 'node:test';
import assert from 'node:assert/strict';
import { discountedTotal, isFree } from '../src/pricing.js';
test('discounted total is exact', () => {
  assert.equal(discountedTotal([{price:100},{price:50}], 10), 135);
});
test('free check', () => { assert.equal(isFree(0), true); assert.equal(isFree(1), false); });
