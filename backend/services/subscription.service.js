let subscriptions = [
  { id: 1, customerId: 1, status: 'Active', startDate: '2026-01-01', endDate: '2026-12-31' },
  { id: 2, customerId: 2, status: 'Active', startDate: '2026-02-01', endDate: '2027-01-31' },
  { id: 3, customerId: 3, status: 'Expired', startDate: '2025-01-01', endDate: '2025-12-31' }
];

export const SubscriptionService = {
  async getAll() {
    return subscriptions;
  }
};
