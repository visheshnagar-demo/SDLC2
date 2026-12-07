import axiosClient from './axiosClient';
import { AuditLog, SystemConfig } from '../types/audit';

export const adminApi = {
  getAuditTrail: async (): Promise<AuditLog[]> => {
    const response = await axiosClient.get<AuditLog[]>('/api/v1/admin/audit-trail');
    return response.data;
  },
  getConfigurations: async (): Promise<SystemConfig[]> => {
    const response = await axiosClient.get<SystemConfig[]>('/api/v1/admin/configurations');
    return response.data;
  },
  updateConfiguration: async (configKey: string, configValue: string): Promise<SystemConfig> => {
    const response = await axiosClient.put<SystemConfig>('/api/v1/admin/configurations', { configKey, configValue });
    return response.data;
  },
};
