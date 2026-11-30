import { request } from './api.js';

export const favoriteService = {
  // Retrieve all favorite products for the logged-in user
  getFavorites: async () => {
    return request('/api/v1/favorites', {
      method: 'GET',
    });
  },

  // Toggle a product in user's favorites collection
  toggleFavorite: async (productId) => {
    return request('/api/v1/favorites/toggle', {
      method: 'POST',
      body: { productId },
    });
  },

  // Remove a product from favorites
  removeFavorite: async (productId) => {
    return request(`/api/v1/favorites/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  },
};

export default favoriteService;
