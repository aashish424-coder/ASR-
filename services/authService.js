import apiClient from './apiClient';

const TOKEN_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';
const REMEMBER_KEY = 'remember_me';

export const authService = {
  getAccessToken: () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_KEY) || sessionStorage.getItem(REFRESH_KEY),

  setTokens(access, refresh, remember = true) {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, access);
    storage.setItem(REFRESH_KEY, refresh);
    if (remember) {
      localStorage.setItem(REMEMBER_KEY, 'true');
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }
  },

  clearTokens() {
    [localStorage, sessionStorage].forEach((s) => {
      s.removeItem(TOKEN_KEY);
      s.removeItem(REFRESH_KEY);
    });
    localStorage.removeItem(REMEMBER_KEY);
  },

  login: (credentials) => apiClient.post('/auth/login/', credentials),

  register: (data) => apiClient.post('/auth/registration/', data),

  logout: () => apiClient.post('/auth/logout/'),

  getUser: () => apiClient.get('/auth/user/'),

  refreshToken: (refresh) => apiClient.post('/auth/token/refresh/', { refresh }),

  resetPassword: (email) => apiClient.post('/auth/password/reset/', { email }),

  googleLogin: (accessToken) =>
    apiClient.post('/auth/google/', { access_token: accessToken }),
};
