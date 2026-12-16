import { request } from './api.js';

export const paymentService = {
  checkoutOrder: async (payload) => {
    return request('/api/v1/orders/checkout', {
      method: 'POST',
      body: payload,
    });
  },

  initializePayment: async ({ orderId, callbackUrl, forceNew = false }) => {
    return request('/api/v1/payments/initialize', {
      method: 'POST',
      body: { orderId, callbackUrl, forceNew },
    });
  },

  verifyPayment: async (reference) => {
    return request(`/api/v1/payments/verify/${encodeURIComponent(reference)}`, {
      method: 'GET',
    });
  },
};

export default paymentService;
