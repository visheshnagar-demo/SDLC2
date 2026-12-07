import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { LoginPage } from './LoginPage';

describe('LoginPage Component', () => {
  it('renders login form and demo credentials buttons', () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/Sign In to Your Account/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/customer@example.com/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In & Authenticate/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Customer/i })).toBeInTheDocument();
  });
});
