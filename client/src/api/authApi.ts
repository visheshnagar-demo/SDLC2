import axiosClient from './axiosClient';
import { AuthResponse } from '../types/auth';

export const authApi = {
  register: async (payload: { email: string; password: string; phoneNumber?: string }): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/api/v1/auth/register', payload);
    return response.data;
  },
  login: async (payload: { email: string; password: string }): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/api/v1/auth/login', payload);
    return response.data;
  },
};
