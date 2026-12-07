import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import RegisterPage from './RegisterPage';
import { AuthProvider } from '../context/AuthContext';

describe('RegisterPage', () => {
  it('renders hero banner and registration form', () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </BrowserRouter>
    );

    expect(screen.getByRole('heading', { level: 1, name: /Institutional-Grade Digital Identity Verification/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: /Create Your Verification Account/i })).toBeInTheDocument();
  });
});
