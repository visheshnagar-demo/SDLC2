export interface VerificationApplication {
  id: string;
  userId: string;
  externalReferenceId?: string;
  status: 'SUBMITTED' | 'IN_REVIEW' | 'FLAGGED' | 'APPROVED' | 'REJECTED';
  riskScore?: number;
  riskTier?: 'LOW' | 'MEDIUM' | 'HIGH';
  assignedOfficerId?: string;
  decisionReason?: string;
  decidedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface IdentityDocument {
  id: string;
  applicationId: string;
  documentType: 'PASSPORT' | 'DRIVERS_LICENSE' | 'NATIONAL_ID';
  issuingCountry: string;
  ocrConfidence: number;
  mrzValid: boolean;
  documentNumberEncrypted?: string;
  expiryDate?: string;
  storagePathFront?: string;
  storagePathBack?: string;
}

export interface BiometricVerification {
  id: string;
  applicationId: string;
  selfieStoragePath?: string;
  livenessScore: number;
  livenessPassed: boolean;
  facialMatchScore: number;
  facialMatchPassed: boolean;
  antiSpoofingFlags?: string;
}
