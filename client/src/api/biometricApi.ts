import axiosClient from './axiosClient';
import { BiometricVerifyRequest, BiometricVerifyResponse } from '../types/verification';

export const biometricApi = {
  verifyBiometrics: async (payload: BiometricVerifyRequest): Promise<BiometricVerifyResponse> => {
    const response = await axiosClient.post<BiometricVerifyResponse>('/api/v1/biometrics/verify', payload);
    return response.data;
  },
};
