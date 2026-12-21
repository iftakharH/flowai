const Transaction = require('../models/Transaction.js');
const { startOfUtcDay } = require('../utils/dates.js');

const MONTH_RE = /^(\d{4})-(\d{2})$/;

const monthlyReport = async (userId, monthInput, todayInput) => {
  const today = startOfUtcDay(todayInput);
  let year = today.getUTCFullYear();
  let monthNumber = today.getUTCMonth() + 1;

  const match = MONTH_RE.exec(monthInput || '');
  if (match) {
    const parsedYear = Number(match[1]);
    const parsedMonth = Number(match[2]);
    if (parsedMonth >= 1 && parsedMonth <= 12 && parsedYear >= 2000 && parsedYear <= 2100) {
      year = parsedYear;
      monthNumber = parsedMonth;
    }
  }

  const start = new Date(Date.UTC(year, monthNumber - 1, 1));
  const end = new Date(Date.UTC(year, monthNumber, 1));
  const previousStart = new Date(Date.UTC(year, monthNumber - 2, 1));

  const [totals, categories, daily, previous] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: start, $lt: end } } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
          expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: previousStart, $lt: start } } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
  ]);

  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();

  return {
    month: `${year}-${String(monthNumber).padStart(2, '0')}`,
    daysInMonth,
    totals,
    categories,
    daily,
    previous,
  };
};

module.exports = { monthlyReport };
