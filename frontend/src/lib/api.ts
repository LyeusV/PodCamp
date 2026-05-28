import axios from 'axios';
import { config } from '@/constants/config';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: config.apiUrl,
  withCredentials: true,
  // 30 saniye limiti kaldırıldı! (Upload işlemlerinde bağlantı kopmasın diye)
  timeout: 0,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (requestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('podcamp-token');
      if (token) {
        requestConfig.headers.Authorization = `Bearer ${token}`;
      }
    }
    return requestConfig;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired — clear auth and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('podcamp-token');
        localStorage.removeItem('podcamp-refresh-token');
        // Don't redirect if already on login/register page
        if (!window.location.pathname.includes('/login') &&
            !window.location.pathname.includes('/register')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
