import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, beforeEach } from 'vitest';
import PasswordStrengthMeter, { calculateStrength } from './components/auth/PasswordStrengthMeter';
import AccountInfoCard from './components/auth/AccountInfoCard';
import TokenStatusCard from './components/auth/TokenStatusCard';
import SecurityAuditTable from './components/auth/SecurityAuditTable';
import App from './App';

describe('PasswordStrengthMeter Unit Tests', () => {
  it('calculates strength correctly for weak, fair, good, strong passwords', () => {
    expect(calculateStrength('').score).toBe(0);
    expect(calculateStrength('short').score).toBe(0);
    expect(calculateStrength('password123').score).toBe(2);
    expect(calculateStrength('Password123').score).toBe(3);
    expect(calculateStrength('Password123!').score).toBe(4);
  });

  it('renders password strength meter when password is provided', () => {
    const { rerender } = render(<PasswordStrengthMeter password="Weak" />);
    expect(screen.getByText(/Password Strength:/i)).toBeInTheDocument();
    expect(screen.getByText(/Weak/i)).toBeInTheDocument();

    rerender(<PasswordStrengthMeter password="StrongP@ssw0rd2026!" />);
    expect(screen.getByText(/Strong/i)).toBeInTheDocument();
  });
});

describe('Dashboard Component Tests', () => {
  const mockUser = {
    id: 'c0a80101-8c0e-41f2-95e2-123456789abc',
    email: 'customer@example.com',
    full_name: 'Jane Doe',
    role: 'CUSTOMER',
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
  };

  it('renders AccountInfoCard with user properties', () => {
    render(<AccountInfoCard user={mockUser} />);
    expect(screen.getByText('Customer Identity Profile')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('customer@example.com')).toBeInTheDocument();
    expect(screen.getByText('CUSTOMER')).toBeInTheDocument();
  });

  it('renders TokenStatusCard with session status', () => {
    render(
      <MemoryRouter>
        <TokenStatusCard token="mock-jwt-token-12345" onRefresh={() => {}} />
      </MemoryRouter>
    );
    expect(screen.getByText(/Active JWT Session Token/i)).toBeInTheDocument();
    expect(screen.getByText(/HS256/i)).toBeInTheDocument();
  });

  it('renders SecurityAuditTable with compliance records', () => {
    render(<SecurityAuditTable user={mockUser} />);
    expect(screen.getByText(/Security & Authentication Audit Trail/i)).toBeInTheDocument();
    expect(screen.getByText(/USER_LOGIN_SUCCESS/i)).toBeInTheDocument();
    expect(screen.getByText(/JWT_TOKEN_ISSUED/i)).toBeInTheDocument();
  });
});

describe('App Route Navigation Tests', () => {
  beforeEach(() => {
    if (window.localStorage) {
      window.localStorage.clear();
    }
  });

  it('renders login page on initial load', async () => {
    render(<App />);
    expect(await screen.findByText(/Sign In to VeriID/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/customer@example.com/i)).toBeInTheDocument();
  });
});
