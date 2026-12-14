/**
 * API Client with automatic credentials (cookies) and token refresh.
 */

const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let isRefreshing = false;
let refreshQueue = [];

const processQueue = (error, token = null) => {
  refreshQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  refreshQueue = [];
};

export async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(!isFormData && { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const config = {
    ...options,
    headers,
    credentials: 'include', // Ensures httpOnly cookies (accessToken, refreshToken) are sent
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ApiError(
      'No internet connection. Please check your network and try again.',
      0,
    );
  }

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkError) {
    throw new ApiError(
      'No internet connection or server unreachable. Please check your network and try again.',
      0,
    );
  }

  // Handle 401 Unauthorized by attempting to refresh token
  if (response.status === 401 && !endpoint.includes('/refresh') && !endpoint.includes('/login') && !endpoint.includes('/register')) {
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshQueue.push({ resolve, reject });
      }).then(() => request(endpoint, options));
    }

    isRefreshing = true;

    try {
      const refreshResponse = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (refreshResponse.ok) {
        processQueue(null);
        return request(endpoint, options);
      } else {
        processQueue(new Error('Session expired'));
      }
    } catch (refreshErr) {
      processQueue(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }

  let data;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    try {
      data = await response.text();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const errorMessage =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      (typeof data === 'string' && data) ||
      'Something went wrong. Please try again.';

    if (
      typeof window !== 'undefined' &&
      !endpoint.includes('/login') &&
      !endpoint.includes('/register') &&
      !endpoint.includes('/auth/me') &&
      (response.status === 401 ||
        (response.status === 403 && errorMessage.toLowerCase().includes('suspended or deleted')))
    ) {
      window.dispatchEvent(
        new CustomEvent('cmopol:session-invalidated', {
          detail: { message: errorMessage },
        }),
      );
    }

    throw new ApiError(errorMessage, response.status, data);
  }

  return data;
}

export default request;
