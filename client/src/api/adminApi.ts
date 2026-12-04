import axiosClient from './axiosClient';
import { AuditLog, SystemConfiguration, WebhookConfig } from '../types/audit';

export const adminApi = {
  getAuditLogs: async (): Promise<AuditLog[]> => {
    const response = await axiosClient.get<AuditLog[]>('/api/v1/admin/audit-trail');
    return response.data;
  },

  getConfigurations: async (): Promise<SystemConfiguration[]> => {
    const response = await axiosClient.get<SystemConfiguration[]>('/api/v1/admin/configurations');
    return response.data;
  },

  updateConfiguration: async (
    configKey: string,
    configValue: string,
    description?: string
  ): Promise<SystemConfiguration> => {
    const response = await axiosClient.put<SystemConfiguration>('/api/v1/admin/configurations', {
      configKey,
      configValue,
      description,
    });
    return response.data;
  },

  getWebhooks: async (): Promise<WebhookConfig[]> => {
    const response = await axiosClient.get<WebhookConfig[]>('/api/v1/external/webhooks');
    return response.data;
  },

  registerWebhook: async (targetUrl: string, eventTypes: string[]): Promise<WebhookConfig> => {
    const response = await axiosClient.post<WebhookConfig>('/api/v1/external/webhooks/register', {
      targetUrl,
      eventTypes,
    });
    return response.data;
  },
};
