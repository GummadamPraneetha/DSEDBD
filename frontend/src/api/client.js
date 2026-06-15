import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach JWT token
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 and token refresh
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return client(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed — clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ─── API Methods ─────────────────────────────────────────────

// Auth
export const authAPI = {
  login: (data) => client.post('/auth/login', data),
  register: (data) => client.post('/auth/register', data),
  refresh: (refreshToken) => client.post('/auth/refresh', { refreshToken }),
};

// Components
export const componentsAPI = {
  getAll: (params) => client.get('/components', { params }),
  getFeatured: () => client.get('/components/featured'),
  getById: (id) => client.get(`/components/${id}`),
  getBySlug: (slug) => client.get(`/components/slug/${slug}`),
  create: (data) => client.post('/components', data),
  update: (id, data) => client.put(`/components/${id}`, data),
  delete: (id) => client.delete(`/components/${id}`),
};

// Categories
export const categoriesAPI = {
  getAll: () => client.get('/categories'),
  getById: (id) => client.get(`/categories/${id}`),
  create: (data) => client.post('/categories', data),
  update: (id, data) => client.put(`/categories/${id}`, data),
  delete: (id) => client.delete(`/categories/${id}`),
};

// Search
export const searchAPI = {
  search: (data) => client.post('/search', data),
};

// Users (Admin)
export const usersAPI = {
  getAll: (params) => client.get('/users', { params }),
  getById: (id) => client.get(`/users/${id}`),
  updateRole: (id, role) => client.put(`/users/${id}/role`, { role }),
  delete: (id) => client.delete(`/users/${id}`),
};

// Ratings
export const ratingsAPI = {
  getByComponent: (componentId) => client.get(`/ratings/component/${componentId}`),
  create: (data) => client.post('/ratings', data),
};

export default client;
