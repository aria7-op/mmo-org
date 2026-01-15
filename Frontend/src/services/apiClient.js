/**
 * API Client
 * Axios instance with interceptors for authentication, error handling, and request/response logging
 */

import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';
import { handleApiError } from '../utils/errorHandler';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  withCredentials: true, // send cookies for httpOnly session/csrf
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor
 * Adds authentication token to requests if available
 */
apiClient.interceptors.request.use(
  (config) => {
    // Prefer httpOnly cookie sessions; fall back to Bearer token if present
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // CSRF: Attach token if available from cookie or meta tag
    const getCookie = (name) => {
      const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
      return match ? decodeURIComponent(match[2]) : null;
    };
    const csrfCookie = getCookie('csrfToken') || getCookie('XSRF-TOKEN');
    const metaToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
    const csrfToken = csrfCookie || metaToken;
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }

    // Do not set Content-Type for FormData - let browser handle it
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
        data: config.data,
      });
    }

    return config;
  },
  (error) => {
    // Handle request error
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles responses and errors globally
 */
apiClient.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
        status: response.status,
        data: response.data,
      });
    }

    // Return data directly if response has success property
    if (response.data && typeof response.data === 'object' && 'success' in response.data) {
      return response.data;
    }

    return response.data || response;
  },
  (error) => {
    // Handle response error
    const errorResponse = error.response;

    // Log error in development
    if (import.meta.env.DEV) {
      console.error('[API Error]', {
        url: error.config?.url,
        method: error.config?.method,
        status: errorResponse?.status,
        data: errorResponse?.data,
        message: error.message,
      });
    }

    // Handle 401 Unauthorized - Clear token and redirect to login
    if (errorResponse?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUser');
      // Optionally redirect to login page
      // window.location.href = '/admin/login';
    }

    // Handle 403 Forbidden
    if (errorResponse?.status === 403) {
      handleApiError(error, 'You do not have permission to perform this action.');
    }

    // Handle 404 Not Found
    if (errorResponse?.status === 404) {
      handleApiError(error, 'Resource not found.');
    }

    // Handle 500 Internal Server Error
    if (errorResponse?.status >= 500) {
      handleApiError(error, 'Server error. Please try again later.');
    }

    // Extract error message from response
    const errorMessage = errorResponse?.data?.message || error.message || 'An error occurred';
    const errorData = errorResponse?.data || { message: errorMessage };

    return Promise.reject({
      ...errorData,
      status: errorResponse?.status,
      originalError: error,
    });
  }
);

/**
 * GET request helper
 */
export const get = async (endpoint, params = {}, config = {}) => {
  try {
    const response = await apiClient.get(endpoint, {
      params,
      ...config,
    });
    return response;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * POST request helper
 */
export const post = async (endpoint, data = {}, config = {}) => {
  try {
    const response = await apiClient.post(endpoint, data, config);
    return response;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * PUT request helper
 */
export const put = async (endpoint, data = {}, config = {}) => {
  try {
    const response = await apiClient.put(endpoint, data, config);
    return response;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * PATCH request helper
 */
export const patch = async (endpoint, data = {}, config = {}) => {
  try {
    const response = await apiClient.patch(endpoint, data, config);
    return response;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * DELETE request helper
 */
export const del = async (endpoint, config = {}) => {
  try {
    const response = await apiClient.delete(endpoint, config);
    return response;
  } catch (error) {
    throw handleApiError(error);
  }
};

/**
 * Upload file helper (multipart/form-data)
 * Supports POST (default) and PUT methods for create/update operations
 */
export const uploadFile = async (endpoint, formData, config = {}) => {
  try {
    const method = (config.method || 'POST').toUpperCase();
    
    // Do NOT set Content-Type manually for FormData
    // Let axios and the browser set it automatically with the correct boundary
    const headers = {
      ...config.headers,
    };
    delete headers['Content-Type'];

    // Remove method from config to avoid passing it to axios
    const { method: _, ...restConfig } = config;

    let response;
    if (method === 'PUT') {
      response = await apiClient.put(endpoint, formData, {
        ...restConfig,
        headers,
      });
    } else {
      // Default to POST for create operations
      response = await apiClient.post(endpoint, formData, {
        ...restConfig,
        headers,
      });
    }

    return response;
  } catch (error) {
    throw handleApiError(error);
  }
};

// Export the axios instance for custom usage
export default apiClient;


