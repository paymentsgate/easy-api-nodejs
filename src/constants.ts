export const UserAgent = 'paymentsgate.easy-api-nodejs';

export const ApiEndpoints = {
  wallet: '/wallet',
  banks: '/banks',
  deals: {
    detail: '/deals/:id',
    payin: '/deals/payin',
    payout: '/deals/payout',
  },
  fx: {
    quote: '/fx/calculatenew',
  },
} as const;
