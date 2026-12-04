export interface FlaggedApplication {
  applicationId: string;
  applicantEmail: string;
  riskScore: number;
  riskTier: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'SUBMITTED' | 'IN_REVIEW' | 'FLAGGED' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export interface ComplianceDecisionRequest {
  decision: 'APPROVED' | 'REJECTED';
  reason: string;
}

export interface ComplianceDecisionResponse {
  applicationId: string;
  status: 'APPROVED' | 'REJECTED';
  decidedAt: string;
}
