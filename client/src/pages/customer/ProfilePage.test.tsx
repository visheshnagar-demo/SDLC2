import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { ProfilePage } from './ProfilePage';

describe('ProfilePage Component', () => {
  it('renders profile management interface and journey stepper', async () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <ProfilePage />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(await screen.findByText(/Profile & Account Management/i)).toBeInTheDocument();
    expect(screen.getByText(/Personal Information & KYC Profile/i)).toBeInTheDocument();
    expect(screen.getByText(/Digital KYC Verification Journey/i)).toBeInTheDocument();
  });
});
