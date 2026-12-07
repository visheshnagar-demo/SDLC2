import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { RegisterPage } from './RegisterPage';

describe('RegisterPage Component', () => {
  it('renders registration form fields and security indicators', () => {
    render(
      <AuthProvider>
        <BrowserRouter>
          <RegisterPage />
        </BrowserRouter>
      </AuthProvider>
    );

    expect(screen.getByText(/Create Your Verification Account/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Johnathan Doe/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/john.doe@example.com/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Register Account & Continue/i })).toBeInTheDocument();
  });
});
