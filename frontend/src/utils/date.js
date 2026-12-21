const pad = (value) => String(value).padStart(2, '0');

// The user's local calendar date as "YYYY-MM-DD".
export const localDateOnly = (date = new Date()) => (
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
);

// Transaction dates are stored as UTC midnight for the chosen calendar date,
// so display them in UTC. Using the browser timezone would show the previous
// day for users west of UTC.
export const formatDateOnly = (value, options = { month: 'short', day: 'numeric', year: 'numeric' }) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(date);
};

export const toDateInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

export const shiftMonth = (monthValue, delta) => {
  const [year, month] = String(monthValue || '').split('-').map(Number);
  if (!year || !month) return localDateOnly().slice(0, 7);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
};
