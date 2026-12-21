const Transaction = require('../models/Transaction.js');
const Budget = require('../models/Budget.js');
const {
  startOfUtcDay,
  addDays,
  startOfUtcMonth,
  addMonths,
  monthRange,
  daysInUtcMonth,
} = require('../utils/dates.js');

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// All-time totals plus this-month and last-month slices. `today` is UTC
// midnight of the user's local calendar date.
const getSummary = async (userId, todayInput) => {
  const today = startOfUtcDay(todayInput);
  const current = monthRange(today);
  const last = monthRange(addMonths(today, -1));

  const [result] = await Transaction.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        totalIncome: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
        totalExpense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } },
        monthIncome: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$type', 'income'] },
                  { $gte: ['$date', current.start] },
                  { $lt: ['$date', current.end] },
                ],
              },
              '$amount',
              0,
            ],
          },
        },
        monthExpense: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$type', 'expense'] },
                  { $gte: ['$date', current.start] },
                  { $lt: ['$date', current.end] },
                ],
              },
              '$amount',
              0,
            ],
          },
        },
        lastMonthIncome: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$type', 'income'] },
                  { $gte: ['$date', last.start] },
                  { $lt: ['$date', last.end] },
                ],
              },
              '$amount',
              0,
            ],
          },
        },
        lastMonthExpense: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$type', 'expense'] },
                  { $gte: ['$date', last.start] },
                  { $lt: ['$date', last.end] },
                ],
              },
              '$amount',
              0,
            ],
          },
        },
      },
    },
  ]);

  // Top categories for the current month (drives the dashboard spending mix).
  const monthCategories = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense', date: { $gte: current.start, $lt: current.end } } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
    { $limit: 6 },
  ]);

  const topCat = monthCategories[0];

  const totalIncome = result?.totalIncome || 0;
  const totalExpense = result?.totalExpense || 0;

  return {
    totalIncome,
    totalExpense,
    remainingBalance: totalIncome - totalExpense,
    monthIncome: result?.monthIncome || 0,
    monthExpense: result?.monthExpense || 0,
    lastMonthIncome: result?.lastMonthIncome || 0,
    lastMonthExpense: result?.lastMonthExpense || 0,
    totalTransactions: result?.count || 0,
    topCategory: topCat ? { name: topCat._id, amount: topCat.total } : null,
    monthCategories: monthCategories.map((item) => ({ name: item._id, amount: item.total })),
  };
};

// Last 7 days (including today) compared with the 7 days before that.
const getWeeklyRecap = async (userId, todayInput) => {
  const today = startOfUtcDay(todayInput);
  const currentStart = addDays(today, -6);
  const previousStart = addDays(today, -13);
  const end = addDays(today, 1);

  const rows = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: previousStart, $lt: end } } },
    {
      $group: {
        _id: {
          bucket: { $cond: [{ $gte: ['$date', currentStart] }, 'current', 'previous'] },
          type: '$type',
          category: '$category',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
  ]);

  let currentSpend = 0;
  let previousSpend = 0;
  let currentIncome = 0;
  let transactionCount = 0;
  const categories = new Map();

  rows.forEach((row) => {
    if (row._id.bucket === 'current') {
      transactionCount += row.count;
      if (row._id.type === 'income') currentIncome += row.total;
      if (row._id.type === 'expense') {
        currentSpend += row.total;
        categories.set(row._id.category, (categories.get(row._id.category) || 0) + row.total);
      }
    } else if (row._id.type === 'expense') {
      previousSpend += row.total;
    }
  });

  const topCategory = [...categories.entries()].sort((a, b) => b[1] - a[1])[0];
  const change = currentSpend - previousSpend;
  return {
    currentSpend,
    previousSpend,
    change,
    changePercent: previousSpend > 0 ? Math.round((change / previousSpend) * 100) : null,
    currentIncome,
    transactionCount,
    topCategory: topCategory ? { name: topCategory[0], amount: topCategory[1] } : null,
    range: { start: currentStart, end },
  };
};

// Chart-ready series: last 7 days (daily) and last 6 months including the
// current one (monthly). Buckets use UTC dates so labels always match the
// calendar date the user entered.
const getFlowSeries = async (userId, todayInput) => {
  const today = startOfUtcDay(todayInput);
  const dailyStart = addDays(today, -6);
  const dailyEnd = addDays(today, 1);
  const currentMonth = startOfUtcMonth(today);
  const monthlyStart = addMonths(currentMonth, -5);
  const monthlyEnd = addMonths(currentMonth, 1);

  const groupStage = {
    income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
    expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } },
  };

  const [dailyRows, monthlyRows] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: dailyStart, $lt: dailyEnd } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          ...groupStage,
        },
      },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: monthlyStart, $lt: monthlyEnd } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          ...groupStage,
        },
      },
    ]),
  ]);

  const dailyMap = new Map(dailyRows.map((row) => [row._id, row]));

  const daily = [];
  for (let i = 6; i >= 0; i -= 1) {
    const day = addDays(today, -i);
    const key = day.toISOString().slice(0, 10);
    const row = dailyMap.get(key) || { income: 0, expense: 0 };
    daily.push({
      date: key,
      label: WEEKDAY_LABELS[day.getUTCDay()],
      income: row.income,
      expense: row.expense,
    });
  }

  const monthly = [];
  for (let i = 5; i >= 0; i -= 1) {
    const month = addMonths(currentMonth, -i);
    const key = month.toISOString().slice(0, 7);
    const row = monthlyRows.find((item) => item._id === key) || { income: 0, expense: 0 };
    monthly.push({
      month: key,
      label: MONTH_LABELS[month.getUTCMonth()],
      income: row.income,
      expense: row.expense,
    });
  }

  return { daily, monthly };
};

// Compares stored budgets against month-to-date spending.
const getBudgetStatus = async (userId, todayInput) => {
  const today = startOfUtcDay(todayInput);
  const { start, end } = monthRange(today);
  const budgets = await Budget.find({ user: userId }).lean();

  const spentByCategory = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense', date: { $gte: start, $lt: end } } },
    { $group: { _id: '$category', spent: { $sum: '$amount' } } },
  ]);

  const categorySpend = new Map(spentByCategory.map((row) => [row._id, row.spent]));
  const totalSpent = [...categorySpend.values()].reduce((sum, value) => sum + value, 0);

  const tracked = budgets.map((budget) => {
    const spent = budget.type === 'overall'
      ? totalSpent
      : categorySpend.get(budget.category) || 0;

    const remaining = budget.amount - spent;

    return {
      _id: budget._id,
      type: budget.type,
      category: budget.category,
      period: budget.period,
      amount: budget.amount,
      spent,
      remaining,
      percentUsed: budget.amount > 0 ? (spent / budget.amount) * 100 : 0,
      overBudget: remaining < 0,
    };
  });

  return {
    period: { start, end },
    totalSpent,
    budgets: tracked,
  };
};

const getAffordability = async (userId, cost, todayInput) => {
  const today = startOfUtcDay(todayInput);
  const { start } = monthRange(today);
  const spentEnd = addDays(today, 1);

  // Total spent this month so far (future-dated entries are excluded).
  const currentMonthExpenses = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        type: 'expense',
        date: { $gte: start, $lt: spentEnd },
      },
    },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  const spentSoFar = currentMonthExpenses.length ? currentMonthExpenses[0].total : 0;

  const summary = await getSummary(userId, today);
  const currentBalance = summary.remainingBalance;

  const daysInMonth = daysInUtcMonth(today);
  const daysPassed = today.getUTCDate();
  const daysLeft = daysInMonth - daysPassed + 1; // including today

  const dailyAverageSpent = daysPassed > 1 ? spentSoFar / daysPassed : spentSoFar;
  const projectedMonthlyExpense = spentSoFar + dailyAverageSpent * daysLeft;

  const canAfford = currentBalance - cost > 0;
  let message = '';

  if (!canAfford) {
    message = 'You cannot afford this right now based on your current balance.';
  } else if (currentBalance - cost < projectedMonthlyExpense * 0.2) {
    message =
      'You can afford this, but it will leave you with very little buffer for the rest of the month based on your spending habits.';
  } else {
    message = 'Yes, you can afford this comfortably.';
  }

  return {
    cost,
    currentBalance,
    spentSoFar,
    dailyAverageSpent,
    daysLeft,
    canAfford,
    message,
  };
};

module.exports = {
  getSummary,
  getWeeklyRecap,
  getFlowSeries,
  getBudgetStatus,
  getAffordability,
};
