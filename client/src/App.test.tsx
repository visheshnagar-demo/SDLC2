import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import App from './App';

describe('Digital Identity Verification App', () => {
  it('renders application structure without crashing', () => {
    render(<App />);
    expect(screen.getByText(/TrustID Platform/i)).toBeInTheDocument();
  });
});
