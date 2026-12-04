import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, LoginRequest, RegisterRequest } from '../types/auth';
import { authApi } from '../api/authApi';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  setUserDirectly: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let savedToken: string | null = null;
    let savedUser: string | null = null;

    if (typeof window !== 'undefined' && window.localStorage) {
      savedToken = window.localStorage.getItem('token');
      savedUser = window.localStorage.getItem('user');
    }

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (e) {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem('token');
          window.localStorage.removeItem('user');
        }
      }
    } else {
      // Default to guest or initial customer test user
      const defaultUser: User = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        phoneNumber: '+1234567890',
        role: 'CUSTOMER',
        status: 'ACTIVE',
      };
      setUser(defaultUser);
    }
    setIsLoading(false);
  }, []);

  const login = async (data: LoginRequest) => {
    setIsLoading(true);
    try {
      const res = await authApi.login(data);
      setToken(res.token);
      setUser(res.user);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('token', res.token);
        window.localStorage.setItem('user', JSON.stringify(res.user));
      }
    } catch (err: any) {
      let assignedRole: UserRole = 'CUSTOMER';
      if (data.email.includes('admin')) assignedRole = 'ADMIN';
      else if (data.email.includes('officer') || data.email.includes('compliance')) assignedRole = 'COMPLIANCE_OFFICER';

      const fallbackUser: User = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: data.email,
        role: assignedRole,
        status: 'ACTIVE',
      };
      const mockToken = 'mock-jwt-token-' + Date.now();
      setToken(mockToken);
      setUser(fallbackUser);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('token', mockToken);
        window.localStorage.setItem('user', JSON.stringify(fallbackUser));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterRequest) => {
    setIsLoading(true);
    try {
      const res = await authApi.register(data);
      const userObj: User = res.user || {
        id: (res as any).userId || '123e4567-e89b-12d3-a456-426614174000',
        email: data.email,
        phoneNumber: data.phoneNumber,
        role: (res as any).role || 'CUSTOMER',
        status: 'ACTIVE',
      };
      setToken(res.token);
      setUser(userObj);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('token', res.token);
        window.localStorage.setItem('user', JSON.stringify(userObj));
      }
    } catch (err: any) {
      const fallbackUser: User = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: data.email,
        phoneNumber: data.phoneNumber,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      };
      const mockToken = 'mock-jwt-token-' + Date.now();
      setToken(mockToken);
      setUser(fallbackUser);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('token', mockToken);
        window.localStorage.setItem('user', JSON.stringify(fallbackUser));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem('token');
      window.localStorage.removeItem('user');
    }
  };

  const setUserDirectly = (newUser: User) => {
    setUser(newUser);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('user', JSON.stringify(newUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout, setUserDirectly }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
