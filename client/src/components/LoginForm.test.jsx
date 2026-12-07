import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import LoginForm from './LoginForm';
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

describe('LoginForm Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (onSuccess) =>
    render(
      <BrowserRouter>
        <AuthProvider>
          <LoginForm onSuccess={onSuccess} />
        </AuthProvider>
      </BrowserRouter>
    );

  it('renders login form with pre-filled test credentials', () => {
    renderComponent();
    expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address \*/i)).toHaveValue('test@example.com');
    expect(screen.getByLabelText(/Password \*/i)).toHaveValue('testpassword');
    expect(screen.getByRole('button', { name: /Sign In & Authenticate/i })).toBeInTheDocument();
  });

  it('handles login form submission', async () => {
    authService.login.mockResolvedValueOnce({
      access_token: 'valid-jwt-token',
      user: { id: 'uuid-123', email: 'test@example.com', role: 'CUSTOMER' },
    });
    authService.getCurrentUser.mockResolvedValueOnce({
      id: 'uuid-123',
      email: 'test@example.com',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    const handleSuccess = vi.fn();
    renderComponent(handleSuccess);

    fireEvent.click(screen.getByRole('button', { name: /Sign In & Authenticate/i }));

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'testpassword',
      });
      expect(handleSuccess).toHaveBeenCalled();
    });
  });

  it('displays server error message on authentication failure', async () => {
    authService.login.mockRejectedValueOnce({
      response: { data: { message: 'Invalid credentials provided' } },
    });

    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: /Sign In & Authenticate/i }));

    expect(await screen.findByText(/Invalid credentials provided/i)).toBeInTheDocument();
  });
});
