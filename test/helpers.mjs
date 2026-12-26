// Assertion helpers that also count every assertion, so the suite can report
// an exact total. Counting is written to ASSERT_LOG when the process exits.
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';

let assertions = 0;
const log = process.env.ASSERT_LOG;

process.on('exit', () => {
  if (log) appendFileSync(log, `${process.pid} ${assertions}\n`);
});

export function eq(actual, expected, message) {
  assertions++;
  assert.equal(actual, expected, message);
}

export function notEq(actual, unexpected, message) {
  assertions++;
  assert.notEqual(actual, unexpected, message);
}

export function ok(value, message) {
  assertions++;
  assert.ok(value, message);
}

export function throws(fn, message) {
  assertions++;
  assert.throws(fn, message);
}

export function deepEq(actual, expected, message) {
  assertions++;
  assert.deepEqual(actual, expected, message);
}
