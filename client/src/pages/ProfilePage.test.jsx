import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import ProfilePage from './ProfilePage';
import { AuthProvider } from '../context/AuthContext';

vi.mock('../services/authService', () => ({
  default: {
    register: vi.fn(),
    login: vi.fn(),
    getCurrentUser: vi.fn().mockResolvedValue({
      id: 'uuid-123',
      email: 'user@example.com',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    }),
    updateProfile: vi.fn(),
    logout: vi.fn(),
  },
}));

describe('ProfilePage', () => {
  it('renders profile page when user has token', async () => {
    localStorage.setItem('token', 'mock-token');
    localStorage.setItem('user', JSON.stringify({ email: 'user@example.com' }));

    render(
      <BrowserRouter>
        <AuthProvider>
          <ProfilePage />
        </AuthProvider>
      </BrowserRouter>
    );

    expect(await screen.findByTestId('profile-summary-banner')).toBeInTheDocument();
  });
});
