import { request } from './api.js';

export const productService = {
  // Get active products with filters (category, search, minPrice, maxPrice, sort, page, limit)
  getProducts: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.append('category', params.category);
    if (params.search) query.append('search', params.search);
    if (params.minPrice !== undefined && params.minPrice !== '') query.append('minPrice', params.minPrice);
    if (params.maxPrice !== undefined && params.maxPrice !== '') query.append('maxPrice', params.maxPrice);
    if (params.sort) query.append('sort', params.sort);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.inStock !== undefined) query.append('inStock', params.inStock);

    const qs = query.toString();
    return request(`/api/v1/products${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  // Get single product by ID or slug
  getProduct: async (idOrSlug) => {
    return request(`/api/v1/products/${encodeURIComponent(idOrSlug)}`, {
      method: 'GET',
    });
  },

  // Get active categories
  getCategories: async () => {
    return request('/api/v1/categories', {
      method: 'GET',
    });
  },

  // Get single category by ID or slug
  getCategory: async (idOrSlug) => {
    return request(`/api/v1/categories/${encodeURIComponent(idOrSlug)}`, {
      method: 'GET',
    });
  },

  // Get Best Sellers products (from category 'best-sellers')
  getBestSellers: async (limit = 8) => {
    return request(`/api/v1/products?category=best-sellers&limit=${limit}`, {
      method: 'GET',
    });
  },
};

export default productService;
