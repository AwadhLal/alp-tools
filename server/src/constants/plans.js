export const SUBSCRIPTION_PLANS = [
  {
    id: 'FREE',
    name: 'Free',
    amountMinor: 0,
    currency: 'INR',
    interval: 'month',
    dailyAiLimit: 15,
    adFree: false,
    features: [
      'All client-side digital tools',
      '15 AI requests per day (when AI is enabled)',
      'Standard resume & invoice exports',
    ],
  },
  {
    id: 'PRO',
    name: 'Pro',
    amountMinor: 9900, // ₹99.00
    currency: 'INR',
    interval: 'month',
    dailyAiLimit: 150,
    adFree: true,
    features: [
      '150 AI requests per day (when AI is enabled)',
      'Ad-free experience',
      'Higher server processing quotas',
    ],
  },
  {
    id: 'BUSINESS',
    name: 'Business',
    amountMinor: 29900, // ₹299.00
    currency: 'INR',
    interval: 'month',
    dailyAiLimit: 500,
    adFree: true,
    features: [
      '500 AI requests per day (when AI is enabled)',
      'Ad-free experience',
      'Full Business Workspace & CSV reports',
    ],
  },
];

export const PLAN_MAP = Object.fromEntries(SUBSCRIPTION_PLANS.map((p) => [p.id, p]));
