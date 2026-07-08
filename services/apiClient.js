import axios from 'axios';
import { API_BASE_URL } from '../constants/config';
import { authService } from './authService';

let isRefreshing = false;
let refreshQueue = [];

function processQueue(error, token = null) {
  refreshQueue.forEach((cb) => cb(error, token));
  refreshQueue = [];
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = authService.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (original && !original._noRetry) {
      original._retryCount = original._retryCount || 0;
      if (original._retryCount < 3 && [502, 503, 504].includes(error.response?.status)) {
        original._retryCount += 1;
        await new Promise((r) => setTimeout(r, 1000 * original._retryCount));
        return apiClient(original);
      }
    }

    if (!original || error.response?.status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    const refresh = authService.getRefreshToken();
    if (!refresh) {
      authService.clearTokens();
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        refreshQueue.push((err, token) => {
          if (err) reject(err);
          else {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(original));
          }
        });
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await authService.refreshToken(refresh);
      const remember = localStorage.getItem('remember_me') === 'true';
      authService.setTokens(data.access, data.refresh ?? refresh, remember);
      processQueue(null, data.access);
      original.headers.Authorization = `Bearer ${data.access}`;
      return apiClient(original);
    } catch (refreshError) {
      processQueue(refreshError, null);
      authService.clearTokens();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default apiClient;
