import axiosClient from './axiosClient';
import {
  ComplianceApplicationSummary,
  ComplianceDecisionRequest,
  ComplianceDecisionResponse,
} from '../types/compliance';

export const complianceApi = {
  getFlaggedApplications: async (): Promise<ComplianceApplicationSummary[]> => {
    const response = await axiosClient.get<ComplianceApplicationSummary[]>('/api/v1/compliance/applications');
    return response.data;
  },

  submitDecision: async (
    applicationId: string,
    payload: ComplianceDecisionRequest
  ): Promise<ComplianceDecisionResponse> => {
    const response = await axiosClient.post<ComplianceDecisionResponse>(
      `/api/v1/compliance/applications/${applicationId}/decision`,
      payload
    );
    return response.data;
  },
};
