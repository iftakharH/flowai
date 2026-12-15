export const plans = {
  free: {
    name: 'Free',
    price: 0,
    cadence: 'forever',
    description: 'The calm essentials for seeing where your money goes.',
    features: ['Unlimited manual entries', 'CSV import', 'Monthly budgets', 'Purchase check', '7-day flow view'],
  },
  pro: {
    name: 'Pro',
    price: 5,
    yearlyPrice: 45,
    cadence: 'per month',
    description: 'A private money signal system for people who want to move with confidence.',
    features: ['Subscription watch with yearly cost', 'Anomaly and forecast signals', 'Savings goals and reports', 'Multiple accounts tracking'],
  },
};

export const proFeatureNames = ['Signals', 'Forecasts', 'Goals', 'Reports'];
