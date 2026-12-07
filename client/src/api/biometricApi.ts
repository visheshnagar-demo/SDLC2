import axiosClient from './axiosClient';

export interface BiometricVerifyRequest {
  applicationId: string;
  selfieStoragePath: string;
}

export interface BiometricVerifyResponse {
  verificationId: string;
  livenessScore: number;
  livenessPassed: boolean;
  facialMatchScore: number;
  facialMatchPassed: boolean;
}

export const biometricApi = {
  verify: async (payload: BiometricVerifyRequest): Promise<BiometricVerifyResponse> => {
    const response = await axiosClient.post<BiometricVerifyResponse>('/api/v1/biometrics/verify', payload);
    return response.data;
  },
};
