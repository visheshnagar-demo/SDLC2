import axiosClient from './axiosClient';
import { RegisterRequest, LoginRequest, AuthResponse } from '../types/auth';

export const authApi = {
  register: async (payload: RegisterRequest): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/api/v1/auth/register', payload);
    return response.data;
  },

  login: async (payload: LoginRequest): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/api/v1/auth/login', payload);
    return response.data;
  },
};
