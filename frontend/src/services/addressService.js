import { request } from './api.js';

export const addressService = {
  // List all addresses for the logged-in user
  getAddresses: async () => {
    return request('/api/v1/addresses', {
      method: 'GET',
    });
  },

  // Get a single address
  getAddress: async (id) => {
    return request(`/api/v1/addresses/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
  },

  // Create a new address
  createAddress: async (addressData) => {
    return request('/api/v1/addresses', {
      method: 'POST',
      body: addressData,
    });
  },

  // Update an address
  updateAddress: async (id, addressData) => {
    return request(`/api/v1/addresses/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: addressData,
    });
  },

  // Delete an address
  deleteAddress: async (id) => {
    return request(`/api/v1/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};

export default addressService;
