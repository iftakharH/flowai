import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDateOnly, localDateOnly, shiftMonth, toDateInputValue } from './date.js';

test('formatDateOnly reads UTC midnight as the intended calendar date', () => {
  assert.equal(formatDateOnly('2026-12-22T00:00:00.000Z', { day: '2-digit' }), '22');
  assert.equal(formatDateOnly('2026-12-22T00:00:00.000Z', { month: 'short', year: '2-digit' }), 'Dec 26');
});

test('toDateInputValue round-trips a UTC stored date', () => {
  assert.equal(toDateInputValue('2026-01-05T00:00:00.000Z'), '2026-01-05');
  assert.equal(toDateInputValue('not-a-date'), '');
});

test('localDateOnly uses local calendar parts', () => {
  assert.equal(localDateOnly(new Date(2026, 11, 22, 23, 30)), '2026-12-22');
});

test('shiftMonth crosses year boundaries both ways', () => {
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
  assert.equal(shiftMonth('2026-03', -5), '2025-10');
});
