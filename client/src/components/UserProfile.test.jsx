import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import UserProfile from './UserProfile';
import { AuthProvider } from '../context/AuthContext';
import authService from '../services/authService';

vi.mock('../services/authService', () => ({
  default: {
    register: vi.fn(),
    login: vi.fn(),
    getCurrentUser: vi.fn(),
    updateProfile: vi.fn(),
    logout: vi.fn(),
  },
  authService: {
    register: vi.fn(),
    login: vi.fn(),
    getCurrentUser: vi.fn(),
    updateProfile: vi.fn(),
    logout: vi.fn(),
  },
}));

describe('UserProfile Component', () => {
  const mockUser = {
    id: 'c39a3f2d-8b4e-4f10-901a-8e2b1f8021a4',
    email: 'test@example.com',
    phone_number: '+1234567890',
    role: 'CUSTOMER',
    status: 'ACTIVE',
    created_at: '2026-05-18T10:00:00Z',
    updated_at: '2026-05-18T10:00:00Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem('token', 'mock-token');
    localStorage.setItem('user', JSON.stringify(mockUser));
    authService.getCurrentUser.mockResolvedValue(mockUser);
  });

  const renderComponent = () =>
    render(
      <BrowserRouter>
        <AuthProvider>
          <UserProfile />
        </AuthProvider>
      </BrowserRouter>
    );

  it('renders profile summary, stepper, and personal information', async () => {
    renderComponent();

    expect(screen.getByTestId('profile-summary-banner')).toBeInTheDocument();
    expect(screen.getByTestId('verification-journey-stepper')).toBeInTheDocument();
    expect(screen.getByTestId('personal-information-card')).toBeInTheDocument();
    expect(screen.getByTestId('active-sessions-table')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByDisplayValue('test@example.com')).toBeInTheDocument();
      expect(screen.getByDisplayValue('+1234567890')).toBeInTheDocument();
    });
  });

  it('allows user to edit and save personal phone number', async () => {
    authService.updateProfile.mockResolvedValueOnce({
      ...mockUser,
      phone_number: '+1987654321',
    });

    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(/Edit Details/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/Edit Details/i));

    const phoneInput = screen.getByLabelText(/Phone \/ Mobile Number/i);
    expect(phoneInput).not.toBeDisabled();

    fireEvent.change(phoneInput, { target: { value: '+1987654321' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Profile Changes/i }));

    await waitFor(() => {
      expect(authService.updateProfile).toHaveBeenCalledWith({
        phoneNumber: '+1987654321',
        phone_number: '+1987654321',
        fullName: undefined,
      });
      expect(screen.getByText(/Profile information updated successfully/i)).toBeInTheDocument();
    });
  });
});
