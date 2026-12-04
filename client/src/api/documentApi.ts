import axiosClient from './axiosClient';

export interface UploadIntentRequest {
  applicationId: string;
  documentType: string;
  fileName: string;
}

export interface UploadIntentResponse {
  uploadUrl: string;
  storagePath: string;
}

export interface ProcessOcrRequest {
  applicationId: string;
  documentType: string;
  storagePath: string;
}

export interface ProcessOcrResponse {
  documentId: string;
  issuingCountry: string;
  ocrConfidence: number;
  mrzValid: boolean;
}

export const documentApi = {
  createUploadIntent: async (payload: UploadIntentRequest): Promise<UploadIntentResponse> => {
    const response = await axiosClient.post<UploadIntentResponse>('/api/v1/documents/upload-intent', payload);
    return response.data;
  },
  processOcr: async (payload: ProcessOcrRequest): Promise<ProcessOcrResponse> => {
    const response = await axiosClient.post<ProcessOcrResponse>('/api/v1/documents/process-ocr', payload);
    return response.data;
  },
};
