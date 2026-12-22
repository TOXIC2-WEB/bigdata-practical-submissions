const test = require('node:test');
const assert = require('node:assert');
const validate = require('../src/validate');

const ok = { title: 'Up', genre: 'Animation', releaseYear: '2009' };

test('accepts a valid movie, rating optional', () => {
  assert.deepStrictEqual(validate(ok).errors, []);
  assert.strictEqual(validate(ok).data.releaseYear, 2009);
});
test('rejects missing or empty required fields', () => {
  assert.strictEqual(validate({}).errors.length, 3);
  assert.strictEqual(validate({ ...ok, title: '   ' }).errors.length, 1);
  assert.strictEqual(validate(undefined).errors.length, 3);
});
test('rejects bad year and rating', () => {
  assert.strictEqual(validate({ ...ok, releaseYear: true }).errors.length, 1);
  assert.strictEqual(validate({ ...ok, rating: 11 }).errors.length, 1);
});
test('PATCH checks only sent fields', () => {
  assert.deepStrictEqual(validate({ rating: '' }, true).data, { rating: null });
  assert.strictEqual(validate({}, true).errors.length, 1);
  assert.strictEqual(validate({ genre: '' }, true).errors.length, 1);
});
