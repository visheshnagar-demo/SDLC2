export type ApplicationStatus = 'SUBMITTED' | 'IN_REVIEW' | 'FLAGGED' | 'APPROVED' | 'REJECTED';
export type RiskTier = 'LOW' | 'MEDIUM' | 'HIGH';
export type DocumentType = 'PASSPORT' | 'DRIVERS_LICENSE' | 'NATIONAL_ID';

export interface VerificationApplication {
  id: string;
  userId: string;
  externalReferenceId?: string;
  status: ApplicationStatus;
  riskScore?: number;
  riskTier?: RiskTier;
  assignedOfficerId?: string;
  decisionReason?: string;
  decidedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UploadIntentRequest {
  applicationId: string;
  documentType: DocumentType;
  fileName: string;
}

export interface UploadIntentResponse {
  uploadUrl: string;
  storagePath: string;
}

export interface ProcessOcrRequest {
  applicationId: string;
  documentType: DocumentType;
  storagePath: string;
}

export interface ProcessOcrResponse {
  documentId: string;
  issuingCountry: string;
  ocrConfidence: number;
  mrzValid: boolean;
  extractedData?: {
    documentNumber?: string;
    fullName?: string;
    dateOfBirth?: string;
    expiryDate?: string;
    nationality?: string;
  };
}

export interface BiometricVerifyRequest {
  applicationId: string;
  selfieStoragePath: string;
}

export interface BiometricVerifyResponse {
  verificationId: string;
  livenessScore: number;
  livenessPassed: boolean;
  facialMatchScore: number;
  facialMatchPassed: boolean;
  antiSpoofingFlags?: string[];
}

export interface IdentityDocument {
  id: string;
  applicationId: string;
  documentType: DocumentType;
  issuingCountry: string;
  ocrConfidence: number;
  mrzValid: boolean;
  storagePathFront: string;
  storagePathBack?: string;
  createdAt: string;
}
