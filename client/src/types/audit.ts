export interface AuditLog {
  id: string;
  eventTimestamp: string;
  actorEmail: string;
  actorId?: string;
  actorRole?: string;
  action: string;
  entityType?: string;
  entityId?: string;
  previousHash: string;
  currentHash: string;
  payloadBefore?: string;
  payloadAfter?: string;
}

export interface SystemConfig {
  configKey: string;
  configValue: string;
  description?: string;
  updatedBy?: string;
  updatedAt?: string;
}
