import axiosClient from './axiosClient';
import { FlaggedApplication, ComplianceDecisionRequest, ComplianceDecisionResponse } from '../types/compliance';

export const complianceApi = {
  getFlaggedApplications: async (): Promise<FlaggedApplication[]> => {
    const response = await axiosClient.get<FlaggedApplication[]>('/api/v1/compliance/applications');
    return response.data;
  },
  submitDecision: async (applicationId: string, payload: ComplianceDecisionRequest): Promise<ComplianceDecisionResponse> => {
    const response = await axiosClient.post<ComplianceDecisionResponse>(`/api/v1/compliance/applications/${applicationId}/decision`, payload);
    return response.data;
  },
};
