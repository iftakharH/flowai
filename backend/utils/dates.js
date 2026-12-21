// Date-only helpers. Transaction dates are stored as UTC midnight for the
// calendar date the user picked, so all bucketing happens in UTC. "Today" is
// supplied by the client (its local calendar date) so users in any timezone
// see the right day/month windows.

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

const startOfUtcDay = (value) => {
  const date = value instanceof Date && !Number.isNaN(value.getTime()) ? value : new Date();
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

// Parses "YYYY-MM-DD" into UTC midnight. Invalid or missing values fall back
// to the fallback date (today by default).
const parseDateOnly = (value, fallback = new Date()) => {
  if (typeof value === 'string' && DATE_ONLY_RE.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (
      date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day
    ) {
      return date;
    }
  }
  return startOfUtcDay(fallback);
};

const toDateOnlyString = (value) => startOfUtcDay(value).toISOString().slice(0, 10);

const addDays = (date, days) => new Date(date.getTime() + days * DAY_MS);

const startOfUtcMonth = (value) => {
  const date = value instanceof Date && !Number.isNaN(value.getTime()) ? value : new Date();
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
};

const addMonths = (date, months) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));

const monthRange = (date) => ({
  start: startOfUtcMonth(date),
  end: addMonths(date, 1),
});

const daysInUtcMonth = (date) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();

module.exports = {
  DAY_MS,
  startOfUtcDay,
  parseDateOnly,
  toDateOnlyString,
  addDays,
  startOfUtcMonth,
  addMonths,
  monthRange,
  daysInUtcMonth,
};
