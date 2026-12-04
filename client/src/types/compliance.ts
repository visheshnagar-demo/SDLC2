import { ApplicationStatus, RiskTier } from './verification';

export interface ComplianceApplicationSummary {
  applicationId: string;
  applicantEmail: string;
  applicantPhone?: string;
  riskScore: number;
  riskTier: RiskTier;
  status: ApplicationStatus;
  createdAt: string;
  documentCount?: number;
  ocrConfidence?: number;
  mrzValid?: boolean;
  livenessScore?: number;
  facialMatchScore?: number;
  flags?: string[];
}

export interface ComplianceDecisionRequest {
  decision: 'APPROVED' | 'REJECTED';
  reason: string;
}

export interface ComplianceDecisionResponse {
  applicationId: string;
  status: ApplicationStatus;
  decidedAt: string;
  reason?: string;
}
