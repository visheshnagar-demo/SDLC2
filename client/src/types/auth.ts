export interface User {
  id: string;
  email: string;
  role: 'CUSTOMER' | 'COMPLIANCE_OFFICER' | 'ADMIN';
  phoneNumber?: string;
  status?: string;
}

export interface AuthResponse {
  token: string;
  user?: User;
  userId?: string;
  email?: string;
  role?: 'CUSTOMER' | 'COMPLIANCE_OFFICER' | 'ADMIN';
}
