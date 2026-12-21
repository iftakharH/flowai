const test = require('node:test');
const assert = require('node:assert/strict');
const {
  startOfUtcDay,
  parseDateOnly,
  toDateOnlyString,
  addDays,
  startOfUtcMonth,
  addMonths,
  monthRange,
  daysInUtcMonth,
} = require('../utils/dates.js');

test('parseDateOnly returns UTC midnight for valid calendar dates', () => {
  const date = parseDateOnly('2026-12-22');
  assert.equal(date.toISOString(), '2026-12-22T00:00:00.000Z');
});

test('parseDateOnly rejects impossible dates and falls back', () => {
  const fallback = new Date('2026-03-10T15:30:00.000Z');
  assert.equal(parseDateOnly('2026-02-31', fallback).toISOString(), '2026-03-10T00:00:00.000Z');
  assert.equal(parseDateOnly('not-a-date', fallback).toISOString(), '2026-03-10T00:00:00.000Z');
  assert.equal(parseDateOnly(undefined, fallback).toISOString(), '2026-03-10T00:00:00.000Z');
  assert.equal(parseDateOnly('2026-2-3', fallback).toISOString(), '2026-03-10T00:00:00.000Z');
});

test('month boundaries handle December into January', () => {
  const december = parseDateOnly('2026-12-22');
  const range = monthRange(december);
  assert.equal(range.start.toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(range.end.toISOString(), '2027-01-01T00:00:00.000Z');

  const previous = monthRange(addMonths(december, -1));
  assert.equal(previous.start.toISOString(), '2026-11-01T00:00:00.000Z');
  assert.equal(previous.end.toISOString(), '2026-12-01T00:00:00.000Z');
});

test('February length and six-month window are correct', () => {
  assert.equal(daysInUtcMonth(parseDateOnly('2024-02-10')), 29);
  assert.equal(daysInUtcMonth(parseDateOnly('2026-02-10')), 28);
  assert.equal(startOfUtcMonth(parseDateOnly('2026-12-22')).toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(addMonths(startOfUtcMonth(parseDateOnly('2026-12-22')), -5).toISOString(), '2026-07-01T00:00:00.000Z');
});

test('weekly windows: last 7 days including today vs previous 7 days', () => {
  const today = parseDateOnly('2026-12-22');
  const currentStart = addDays(today, -6);
  const previousStart = addDays(today, -13);
  const end = addDays(today, 1);
  assert.equal(currentStart.toISOString(), '2026-12-16T00:00:00.000Z');
  assert.equal(previousStart.toISOString(), '2026-12-09T00:00:00.000Z');
  assert.equal(end.toISOString(), '2026-12-23T00:00:00.000Z');
});

test('startOfUtcDay and toDateOnlyString ignore time of day', () => {
  const value = new Date('2026-12-22T23:59:59.999Z');
  assert.equal(startOfUtcDay(value).toISOString(), '2026-12-22T00:00:00.000Z');
  assert.equal(toDateOnlyString(value), '2026-12-22');
});
