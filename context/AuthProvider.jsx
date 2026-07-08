import { useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (!authService.getAccessToken()) {
        if (!cancelled) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      try {
        const { data } = await authService.getUser();
        if (!cancelled) setUser(data);
      } catch {
        authService.clearTokens();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchUser = useCallback(async () => {
    if (!authService.getAccessToken()) {
      setUser(null);
      return;
    }
    const { data } = await authService.getUser();
    setUser(data);
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await authService.login({
      username: credentials.username,
      password: credentials.password,
    });
    authService.setTokens(data.access, data.refresh, credentials.remember !== false);
    const userRes = await authService.getUser();
    setUser(userRes.data);
    return userRes.data;
  }, []);

  const register = useCallback(async (formData) => {
    await authService.register(formData);
    return login({
      username: formData.username,
      password: formData.password1,
      remember: true,
    });
  }, [login]);

  const googleLogin = useCallback(async (accessToken) => {
    const { data } = await authService.googleLogin(accessToken);
    authService.setTokens(data.access, data.refresh, true);
    const userRes = await authService.getUser();
    setUser(userRes.data);
    return userRes.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* token may already be invalid */
    }
    authService.clearTokens();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      googleLogin,
      logout,
      refreshUser: fetchUser,
    }),
    [user, loading, login, register, googleLogin, logout, fetchUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
