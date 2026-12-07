export interface User {
  id: string;
  email: string;
  role: 'CUSTOMER' | 'COMPLIANCE_OFFICER' | 'ADMIN';
  fullName?: string;
  phoneNumber?: string;
  status?: string;
  preferredContactMethod?: 'EMAIL' | 'SMS' | 'PHONE' | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProfile extends User {
  fullName?: string;
  phoneNumber?: string;
  preferredContactMethod?: 'EMAIL' | 'SMS' | 'PHONE' | string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token?: string;
  accessToken?: string;
  access_token?: string;
  tokenType?: string;
  token_type?: string;
  expiresIn?: number;
  expires_in?: number;
  user?: User;
  userId?: string;
  email?: string;
  role?: 'CUSTOMER' | 'COMPLIANCE_OFFICER' | 'ADMIN';
}

export interface UserSession {
  sessionId: string;
  device: string;
  ipAddress: string;
  location: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}
