import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readNumber, fieldsFor } from './logTypes.js';

test('readNumber: blank is fine, junk and out-of-range are flagged', () => {
  assert.equal(readNumber(''), undefined);
  assert.equal(readNumber('  '), undefined);
  assert.equal(readNumber('30'), 30);
  assert.equal(readNumber('2,5'), 2.5);
  assert.ok(Number.isNaN(readNumber('abc')));
  assert.ok(Number.isNaN(readNumber('-3')));
  assert.ok(Number.isNaN(readNumber('700', { max: 600 })));
  assert.ok(Number.isNaN(readNumber('2.5', { whole: true })));
});

test('every log type has its own fields', () => {
  assert.deepEqual(fieldsFor('gi').map(f => f.key), ['minutes', 'rolls']);
  assert.deepEqual(fieldsFor('treadmill').map(f => f.key), ['minutes', 'distanceMi', 'incline', 'kcal']);
  assert.deepEqual(fieldsFor('workout').map(f => f.key), ['minutes', 'kcal']);
});
