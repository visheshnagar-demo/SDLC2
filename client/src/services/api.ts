import { axiosClient } from '../api/axiosClient';
import { authApi } from '../api/authApi';
import { userApi } from '../api/userApi';
import { documentApi } from '../api/documentApi';
import { biometricApi } from '../api/biometricApi';
import { complianceApi } from '../api/complianceApi';
import { adminApi } from '../api/adminApi';
import { VerificationApplication } from '../types/verification';

export const verificationApi = {
  createApplication: async (payload: { userId: string; externalReferenceId?: string }): Promise<VerificationApplication> => {
    const response = await axiosClient.post<VerificationApplication>('/api/v1/verifications', payload);
    return response.data;
  },
  getApplication: async (id: string): Promise<VerificationApplication> => {
    const response = await axiosClient.get<VerificationApplication>(`/api/v1/verifications/${id}`);
    return response.data;
  },
};

export const partnerApi = {
  getWebhooks: async (): Promise<any[]> => {
    const response = await axiosClient.get('/api/v1/external/webhooks');
    return response.data;
  },
  registerWebhook: async (payload: { targetUrl: string; eventTypes: string[] }): Promise<any> => {
    const response = await axiosClient.post('/api/v1/external/webhooks/register', payload);
    return response.data;
  },
};

export {
  axiosClient,
  authApi,
  userApi,
  documentApi,
  biometricApi,
  complianceApi,
  adminApi,
};
