import axiosClient from './axiosClient';
import { AuthResponse } from '../types/auth';

export const authApi = {
  register: async (payload: {
    email: string;
    password: string;
    phoneNumber?: string;
    fullName?: string;
  }): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/api/v1/auth/register', payload);
    const data = response.data;
    const token = data.token || data.accessToken || data.access_token || '';
    return {
      ...data,
      token,
    };
  },
  login: async (payload: { email: string; password: string }): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/api/v1/auth/login', payload);
    const data = response.data;
    const token = data.token || data.accessToken || data.access_token || '';
    return {
      ...data,
      token,
    };
  },
};

export default authApi;
