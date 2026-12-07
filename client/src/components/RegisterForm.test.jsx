import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import RegisterForm from './RegisterForm';
import { AuthProvider } from '../context/AuthContext';
import authService from '../services/authService';

vi.mock('../services/authService', () => ({
  default: {
    register: vi.fn(),
    login: vi.fn(),
    getCurrentUser: vi.fn(),
    logout: vi.fn(),
  },
  authService: {
    register: vi.fn(),
    login: vi.fn(),
    getCurrentUser: vi.fn(),
    logout: vi.fn(),
  },
}));

describe('RegisterForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <BrowserRouter>
        <AuthProvider>
          <RegisterForm />
        </AuthProvider>
      </BrowserRouter>
    );

  it('renders registration fields and submit button', () => {
    renderComponent();
    expect(screen.getByText(/Create Your Verification Account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address \*/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password \*/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirm Password \*/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Register Account & Continue/i })).toBeInTheDocument();
  });

  it('shows validation error when passwords do not match', async () => {
    renderComponent();
    fireEvent.change(screen.getByLabelText(/Email Address \*/i), {
      target: { value: 'newuser@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password \*/i), {
      target: { value: 'ValidPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password \*/i), {
      target: { value: 'MismatchPass123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Register Account & Continue/i }));

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('calls authService.register on successful validation', async () => {
    authService.register.mockResolvedValueOnce({
      access_token: 'test-token',
      user: { id: 'uuid-1', email: 'test@example.com' },
    });

    renderComponent();
    fireEvent.change(screen.getByLabelText(/Email Address \*/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password \*/i), {
      target: { value: 'ValidPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password \*/i), {
      target: { value: 'ValidPass123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Register Account & Continue/i }));

    await waitFor(() => {
      expect(authService.register).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'ValidPass123!',
        phoneNumber: undefined,
        fullName: undefined,
      });
    });
  });
});
