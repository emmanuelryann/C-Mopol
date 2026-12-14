import { request } from './api.js';

const toQueryString = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : '';
};

export const adminService = {
  // ── Dashboard & Analytics ────────────────────────────────────
  getDashboardStats: async () => {
    return request('/api/v1/admin/dashboard', { method: 'GET' });
  },

  getSessionStats: async () => {
    return request('/api/v1/admin/sessions/stats', { method: 'GET' });
  },

  // ── Products Management ──────────────────────────────────────
  getProducts: async (params = {}) => {
    return request(`/api/v1/products/admin${toQueryString(params)}`, { method: 'GET' });
  },

  getProduct: async (id) => {
    return request(`/api/v1/products/admin/${encodeURIComponent(id)}`, { method: 'GET' });
  },

  createProduct: async (payload) => {
    return request('/api/v1/products', { method: 'POST', body: payload });
  },

  updateProduct: async (id, payload) => {
    return request(`/api/v1/products/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  },

  archiveProduct: async (id) => {
    return request(`/api/v1/products/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  restoreProduct: async (id) => {
    return request(`/api/v1/products/${encodeURIComponent(id)}/restore`, { method: 'PATCH' });
  },

  // ── Image Uploads (Cloudinary via Multer) ────────────────────
  uploadImages: async (files) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    return request('/api/v1/upload/images', { method: 'POST', body: formData });
  },

  deleteProductImages: async (productId, urls) => {
    return request(`/api/v1/upload/product/${encodeURIComponent(productId)}/images`, {
      method: 'DELETE',
      body: { urls },
    });
  },

  // ── Categories Management ────────────────────────────────────
  getCategories: async (params = {}) => {
    return request(`/api/v1/categories/admin${toQueryString(params)}`, { method: 'GET' });
  },

  createCategory: async (payload) => {
    return request('/api/v1/categories', { method: 'POST', body: payload });
  },

  updateCategory: async (id, payload) => {
    return request(`/api/v1/categories/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  },

  restoreCategory: async (id) => {
    return request(`/api/v1/categories/${encodeURIComponent(id)}/restore`, { method: 'PATCH' });
  },

  deleteCategory: async (id) => {
    return request(`/api/v1/categories/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  // ── Orders & Fulfillment ─────────────────────────────────────
  getOrders: async (params = {}) => {
    return request(`/api/v1/orders/admin${toQueryString(params)}`, { method: 'GET' });
  },

  getOrder: async (id) => {
    return request(`/api/v1/orders/admin/${encodeURIComponent(id)}`, { method: 'GET' });
  },

  updateOrderStatus: async (id, payload) => {
    return request(`/api/v1/orders/admin/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: payload,
    });
  },

  updateOrderPaymentStatus: async (id, paymentStatus) => {
    return request(`/api/v1/admin/orders/${encodeURIComponent(id)}/payment`, {
      method: 'PATCH',
      body: { paymentStatus },
    });
  },

  // ── Inventory Monitoring ─────────────────────────────────────
  getInventory: async (params = {}) => {
    return request(`/api/v1/admin/inventory${toQueryString(params)}`, { method: 'GET' });
  },

  // ── Users & Sessions Management ──────────────────────────────
  getUsers: async (params = {}) => {
    return request(`/api/v1/admin/users${toQueryString(params)}`, { method: 'GET' });
  },

  getUser: async (id) => {
    return request(`/api/v1/admin/users/${encodeURIComponent(id)}`, { method: 'GET' });
  },

  deleteUser: async (id) => {
    return request(`/api/v1/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  updateUser: async (id, payload) => {
    return request(`/api/v1/admin/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: payload,
    });
  },

  getUserSessions: async (userId) => {
    return request(`/api/v1/admin/users/${encodeURIComponent(userId)}/sessions`, { method: 'GET' });
  },

  revokeUserSessions: async (userId) => {
    return request(`/api/v1/admin/users/${encodeURIComponent(userId)}/sessions`, {
      method: 'DELETE',
    });
  },

  // ── Payments Monitoring ──────────────────────────────────────
  getPayments: async (params = {}) => {
    return request(`/api/v1/admin/payments${toQueryString(params)}`, { method: 'GET' });
  },

  // ── Security & Activity Audit Logs ───────────────────────────
  getAuditLogs: async (params = {}) => {
    return request(`/api/v1/admin/audit-logs${toQueryString(params)}`, { method: 'GET' });
  },
};

export default adminService;
