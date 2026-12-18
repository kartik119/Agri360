import axios from 'axios';
import { getToken } from './auth';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data)
};

export const weatherAPI = {
  getWeather: (city) => api.get(`/weather/${encodeURIComponent(city)}`),
  getByCoords: (lat, lon, meta = {}) =>
    api.get('/weather/coords', {
      params: {
        lat,
        lon,
        ...(meta.label ? { label: meta.label } : {}),
        ...(meta.region ? { region: meta.region } : {}),
        ...(meta.country ? { country: meta.country } : {})
      }
    }),
  getAuto: () => api.get('/weather/auto'),
  suggestCities: (q) => api.get('/weather/suggest', { params: { q } })
};

export const cropAPI = {
  getOptions: () => api.get('/crop/options'),
  getRecommendations: (data) => api.post('/crop/recommend', data)
};

export const priceAPI = {
  getPrices: (params = {}) => api.get('/market', { params }),
  getStatus: () => api.get('/market/status'),
  syncPrices: () => api.post('/market/sync')
};

export const diseaseAPI = {
  getCatalog: () => api.get('/disease/catalog'),
  analyzePhotos: (payload) => api.post('/disease/analyze', payload)
};

export const orderAPI = {
  createOrder: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my'),
  getAllOrders: () => api.get('/orders/all'),
  updateOrderStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  deleteOrder: (id) => api.delete(`/orders/${id}`)
};

export const configAPI = {
  getPublicConfig: () => api.get('/config/public')
};

export const adminAPI = {
  getOverview: () => api.get('/admin/overview'),
  updateConfigSection: (section, data) => api.put(`/admin/config/${section}`, { data }),
  resetConfigSection: (section) => api.post(`/admin/config/${section}/reset`),
  getUsers: () => api.get('/admin/users'),
  createUser: (data) => api.post('/admin/users', data),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
  resetUserPassword: (id, password) => api.patch(`/admin/users/${id}/password`, { password }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`)
};

export default api;
