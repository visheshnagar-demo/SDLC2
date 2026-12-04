export type UserRole = 'CUSTOMER' | 'COMPLIANCE_OFFICER' | 'ADMIN' | 'PARTNER';

export interface User {
  id: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  status: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  email: string;
  password: string;
  phoneNumber?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}
