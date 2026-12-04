import axiosClient from './axiosClient';
import {
  UploadIntentRequest,
  UploadIntentResponse,
  ProcessOcrRequest,
  ProcessOcrResponse,
  VerificationApplication,
} from '../types/verification';

export const documentApi = {
  createApplication: async (externalReferenceId?: string): Promise<VerificationApplication> => {
    const response = await axiosClient.post<VerificationApplication>('/api/v1/verifications', {
      externalReferenceId,
    });
    return response.data;
  },

  getApplication: async (id: string): Promise<VerificationApplication> => {
    const response = await axiosClient.get<VerificationApplication>(`/api/v1/verifications/${id}`);
    return response.data;
  },

  getUploadIntent: async (payload: UploadIntentRequest): Promise<UploadIntentResponse> => {
    const response = await axiosClient.post<UploadIntentResponse>('/api/v1/documents/upload-intent', payload);
    return response.data;
  },

  uploadFileToStorage: async (uploadUrl: string, file: File): Promise<void> => {
    // If uploadUrl starts with http, we can PUT directly or simulate upload
    try {
      await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type || 'image/jpeg',
        },
      });
    } catch (e) {
      console.warn('Storage direct upload note:', e);
    }
  },

  processOcr: async (payload: ProcessOcrRequest): Promise<ProcessOcrResponse> => {
    const response = await axiosClient.post<ProcessOcrResponse>('/api/v1/documents/process-ocr', payload);
    return response.data;
  },
};
