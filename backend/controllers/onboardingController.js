const { insertManyTransactions } = require('../services/transactionService.js');
const { getSummary } = require('../services/insightService.js');
const { publicProfile } = require('../services/profileService.js');
const { parseDateOnly, startOfUtcMonth } = require('../utils/dates.js');

const completeOnboarding = async (req, res, next) => {
  try {
    const profile = req.profile;
    const today = parseDateOnly(req.body.today);

    if (profile.onboardingCompleted) {
      return res.json({ alreadyCompleted: true, summary: await getSummary(req.user._id, today) });
    }

    const { goal, monthlyIncome, firstExpense } = req.body;
    const rows = [{
      amount: monthlyIncome,
      type: 'income',
      category: 'Income',
      note: 'Income for this month',
      date: startOfUtcMonth(today),
    }];

    if (firstExpense) {
      rows.push({
        amount: firstExpense.amount,
        type: 'expense',
        category: firstExpense.category,
        note: firstExpense.note || 'First tracked expense',
        date: parseDateOnly(firstExpense.date, today),
      });
    }

    await insertManyTransactions(req.user._id, rows);

    profile.onboardingCompleted = true;
    profile.onboardingGoal = goal;
    await profile.save();

    return res.status(201).json({
      profile: publicProfile(profile),
      summary: await getSummary(req.user._id, today),
    });
  } catch (error) {
    return next(error);
  }
};

const skipOnboarding = async (req, res, next) => {
  try {
    const profile = req.profile;
    if (!profile.onboardingCompleted) {
      profile.onboardingCompleted = true;
      await profile.save();
    }
    return res.json({ profile: publicProfile(profile) });
  } catch (error) {
    return next(error);
  }
};

module.exports = { completeOnboarding, skipOnboarding };
