import axios from 'axios';
import { getToken } from './auth';

const API_URL = '/api';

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
  getWeather: (city) => api.get(`/weather/${city}`)
};

export const cropAPI = {
  getRecommendations: (data) => api.post('/crop/recommend', data)  // Fixed: removed 's'
};

export const priceAPI = {
  getPrices: () => api.get('/market')  // Fixed: changed to '/market'
};

export const orderAPI = {
  createOrder: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my'),
  getAllOrders: () => api.get('/orders/all'),
  deleteOrder: (id) => api.delete(`/orders/${id}`)
};

export default api;
