import { request } from './api.js';

export const cartService = {
  // Retrieve the user's cart
  getCart: async () => {
    return request('/api/v1/cart', {
      method: 'GET',
    });
  },

  // Add a product to the cart
  addItem: async (productId, quantity = 1) => {
    return request('/api/v1/cart/items', {
      method: 'POST',
      body: { product: productId, quantity },
    });
  },

  // Update quantity of an item already in the cart
  updateItem: async (productId, quantity) => {
    return request(`/api/v1/cart/items/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: { quantity },
    });
  },

  // Remove a single item from the cart
  removeItem: async (productId) => {
    return request(`/api/v1/cart/items/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  },

  // Clear the entire cart
  clearCart: async () => {
    return request('/api/v1/cart', {
      method: 'DELETE',
    });
  },
};

export default cartService;
