/**
 * useAuth Hook
 * Manages authentication state and operations
 */

import { useState, useCallback } from 'react';
import { authAPI } from '@/lib/api';

export const useAuth = () => {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('accessToken')
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refresh access token using stored refresh token
  const refreshAccessToken = useCallback(async () => {
    const storedRefresh = localStorage.getItem('refreshToken');
    if (!storedRefresh) {
      throw new Error('No refresh token available');
    }

    const response = await authAPI.refreshToken(storedRefresh);
    const newAccessToken = response?.data?.accessToken || response?.data?.data?.accessToken;

    if (!newAccessToken) {
      throw new Error('Failed to refresh access token');
    }

    localStorage.setItem('accessToken', newAccessToken);
    setToken(newAccessToken);
    return newAccessToken;
  }, []);

  // Login user
  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authAPI.login(email, password);
      // Extract from response.data.data (backend returns { success, message, data: { user, accessToken, refreshToken } })
      const userData = response?.data?.data || response?.data;
      const accessToken = userData?.accessToken;
      const refreshToken = userData?.refreshToken;
      const user = userData?.user;

      if (!accessToken || !refreshToken) {
        throw new Error('Invalid response from server');
      }

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      setToken(accessToken);
      setUser(user);
      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'Login failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Register user
  const register = useCallback(async (data: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authAPI.register(data);
      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'Registration failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Logout user
  const logout = useCallback(async () => {
    setLoading(true);
    try {
      if (token) {
        await authAPI.logout(token);
      }
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setToken(null);
      setUser(null);
    } catch (err: any) {
      console.error('Logout error:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Get current user
  const getCurrentUser = useCallback(async () => {
    if (!token) return null;
    setLoading(true);
    try {
      const response = await authAPI.getMe(token);
      // Extract from response.data.data (backend returns { success, message, data: { user } })
      const userData = response?.data?.data?.user || response?.data?.user || response?.data?.data || response?.data;
      setUser(userData);
      return userData;
    } catch (err: any) {
      console.error('Get user error:', err);

      // Attempt one silent refresh then retry
      try {
        const newToken = await refreshAccessToken();
        const retryResponse = await authAPI.getMe(newToken);
        const userData = retryResponse?.data?.data?.user || retryResponse?.data?.user || retryResponse?.data?.data || retryResponse?.data;
        setUser(userData);
        return userData;
      } catch (refreshErr) {
        console.error('Refresh token failed:', refreshErr);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setToken(null);
        setUser(null);
        return null;
      }
    } finally {
      setLoading(false);
    }
  }, [refreshAccessToken, token]);

  return {
    user,
    token,
    loading,
    error,
    login,
    register,
    logout,
    getCurrentUser,
    refreshAccessToken,
    isAuthenticated: !!token,
  };
};
