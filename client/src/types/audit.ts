export interface AuditLog {
  id: string;
  eventTimestamp: string;
  actorId?: string;
  actorEmail?: string;
  actorRole?: string;
  action: string;
  entityType?: string;
  entityId?: string;
  ipAddress?: string;
  userAgent?: string;
  payloadBefore?: string;
  payloadAfter?: string;
  previousHash: string;
  currentHash: string;
}

export interface SystemConfiguration {
  configKey: string;
  configValue: string;
  description?: string;
  updatedBy?: string;
  updatedAt?: string;
}

export interface WebhookConfig {
  id: string;
  partnerId: string;
  targetUrl: string;
  secretKey?: string;
  eventTypes: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}
