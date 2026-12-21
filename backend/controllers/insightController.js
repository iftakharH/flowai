const {
  getSummary,
  getWeeklyRecap,
  getFlowSeries,
  getBudgetStatus,
  getAffordability,
} = require('../services/insightService.js');
const { detectRecurring, detectAnomalies, forecast } = require('../services/smartService.js');
const { getTransactions } = require('../services/transactionService.js');
const cache = require('../utils/cache.js');
const { parseDateOnly, toDateOnlyString } = require('../utils/dates.js');

const OVERVIEW_TTL_MS = 30000;

// `today` comes from the browser as "YYYY-MM-DD" (the user's local date).
// Missing or invalid values fall back to the server's UTC date.
const resolveToday = (value) => parseDateOnly(value);

const fetchOverview = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const today = resolveToday(req.query.today);
    const cacheKey = `user:${userId}:overview:${toDateOnlyString(today)}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    const [summary, weekly, flow, recent] = await Promise.all([
      getSummary(userId, today),
      getWeeklyRecap(userId, today),
      getFlowSeries(userId, today),
      getTransactions(userId, { limit: 5, page: 1 }),
    ]);

    let smart = { recurring: [], anomalies: [], forecast: null };
    if (req.profile?.plan === 'pro') {
      const [recurring, anomalies, forecastData] = await Promise.all([
        detectRecurring(userId, req.profile?.ignoredRecurring || []),
        detectAnomalies(userId),
        forecast(userId, summary),
      ]);
      smart = { recurring, anomalies, forecast: forecastData };
    }

    const payload = {
      summary,
      weekly,
      flow,
      recentTransactions: recent.transactions,
      smart,
    };

    cache.set(cacheKey, payload, OVERVIEW_TTL_MS);
    return res.json(payload);
  } catch (error) {
    return next(error);
  }
};

const fetchSummary = async (req, res, next) => {
  try {
    res.json(await getSummary(req.user._id, resolveToday(req.query.today)));
  } catch (error) {
    next(error);
  }
};

const fetchFlowSeries = async (req, res, next) => {
  try {
    res.json(await getFlowSeries(req.user._id, resolveToday(req.query.today)));
  } catch (error) {
    next(error);
  }
};

const fetchBudgetStatus = async (req, res, next) => {
  try {
    res.json(await getBudgetStatus(req.user._id, resolveToday(req.query.today)));
  } catch (error) {
    next(error);
  }
};

const checkAffordability = async (req, res, next) => {
  try {
    const { cost } = req.body;
    if (!cost || cost <= 0) {
      res.status(400);
      throw new Error('Please enter a valid cost');
    }

    res.json(await getAffordability(req.user._id, cost, resolveToday(req.body.today)));
  } catch (error) {
    next(error);
  }
};

module.exports = {
  fetchOverview,
  fetchSummary,
  fetchFlowSeries,
  fetchBudgetStatus,
  checkAffordability,
};
