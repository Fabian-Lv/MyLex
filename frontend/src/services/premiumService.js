import api from './api';

export const premiumService = {
  createCheckoutSession: async (tier, billingCycle) => {
    const response = await api.post('/api/stripe/create-checkout-session', {
      tier,
      billingCycle
    });
    return response.data;
  },

  cancelSubscription: async () => {
    const response = await api.post('/api/stripe/cancel-subscription');
    return response.data;
  },

  getSubscriptionStatus: async () => {
    const response = await api.get('/api/stripe/subscription-status');
    return response.data;
  }
};
