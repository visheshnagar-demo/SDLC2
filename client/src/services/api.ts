import { axiosClient } from '../api/axiosClient';
import { RegisterRequest, LoginRequest, AuthResponse, User } from '../types/auth';
import {
  VerificationApplication,
  UploadIntentRequest,
  UploadIntentResponse,
  ProcessOcrRequest,
  ProcessOcrResponse,
  BiometricVerifyRequest,
  BiometricVerifyResponse,
} from '../types/verification';
import {
  ComplianceApplicationSummary,
  ComplianceDecisionRequest,
  ComplianceDecisionResponse,
} from '../types/compliance';
import { AuditLog, SystemConfiguration, WebhookConfig } from '../types/audit';

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const api = {
  // Auth
  register: (data: RegisterRequest) => axiosClient.post<AuthResponse>('/api/v1/auth/register', data),
  login: (data: LoginRequest) => axiosClient.post<AuthResponse>('/api/v1/auth/login', data),

  // Verification Application
  createApplication: (externalRef?: string) =>
    axiosClient.post<VerificationApplication>('/api/v1/verifications', { externalReferenceId: externalRef }),
  getApplication: (id: string) =>
    axiosClient.get<VerificationApplication>(`/api/v1/verifications/${id}`),

  // Documents & OCR
  getUploadIntent: (data: UploadIntentRequest) =>
    axiosClient.post<UploadIntentResponse>('/api/v1/documents/upload-intent', data),
  processOcr: (data: ProcessOcrRequest) =>
    axiosClient.post<ProcessOcrResponse>('/api/v1/documents/process-ocr', data),

  // Biometrics
  verifyBiometrics: (data: BiometricVerifyRequest) =>
    axiosClient.post<BiometricVerifyResponse>('/api/v1/biometrics/verify', data),

  // Compliance
  getFlaggedApplications: () =>
    axiosClient.get<ComplianceApplicationSummary[]>('/api/v1/compliance/applications'),
  submitDecision: (applicationId: string, data: ComplianceDecisionRequest) =>
    axiosClient.post<ComplianceDecisionResponse>(`/api/v1/compliance/applications/${applicationId}/decision`, data),

  // Admin & Audit
  getAuditLogs: () =>
    axiosClient.get<AuditLog[]>('/api/v1/admin/audit-trail'),
  getConfigurations: () =>
    axiosClient.get<SystemConfiguration[]>('/api/v1/admin/configurations'),
  updateConfiguration: (key: string, value: string, description?: string) =>
    axiosClient.put<SystemConfiguration>('/api/v1/admin/configurations', { configKey: key, configValue: value, description }),

  // Partner Webhooks
  getWebhooks: () =>
    axiosClient.get<WebhookConfig[]>('/api/v1/external/webhooks'),
  registerWebhook: (data: { targetUrl: string; eventTypes: string[] }) =>
    axiosClient.post<WebhookConfig>('/api/v1/external/webhooks/register', data),
};

export default api;
