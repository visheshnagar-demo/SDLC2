import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('veriid_user');
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('veriid_token'));
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const clearError = () => setError(null);

  const fetchProfile = useCallback(async () => {
    try {
      const userData = await authApi.getCurrentUser();
      setUser(userData);
      localStorage.setItem('veriid_user', JSON.stringify(userData));
    } catch (err) {
      console.warn('Failed to fetch user profile:', err);
      // If token is invalid, clear state
      if (err.response?.status === 401) {
        logout();
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setIsLoading(false);
    }
  }, [token, fetchProfile]);

  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authApi.login({ email, password });
      const authToken = data.token;
      const authUser = data.user;

      setToken(authToken);
      setUser(authUser);
      localStorage.setItem('veriid_token', authToken);
      localStorage.setItem('veriid_user', JSON.stringify(authUser));
      return { success: true, data };
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Invalid email or password. Please try again.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email, password, fullName) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await authApi.register({
        email,
        password,
        full_name: fullName,
      });
      const authToken = data.token;
      const authUser = data.user;

      if (authToken) {
        setToken(authToken);
        setUser(authUser);
        localStorage.setItem('veriid_token', authToken);
        localStorage.setItem('veriid_user', JSON.stringify(authUser));
      }
      return { success: true, data };
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Registration failed. Email may already be in use.';
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('veriid_token');
    localStorage.removeItem('veriid_user');
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    isLoading,
    error,
    login,
    register,
    logout,
    refreshUser: fetchProfile,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
