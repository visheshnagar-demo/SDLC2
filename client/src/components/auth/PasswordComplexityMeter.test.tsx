import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { PasswordComplexityMeter } from './PasswordComplexityMeter';

describe('PasswordComplexityMeter Component', () => {
  it('displays Empty when password is blank', () => {
    render(<PasswordComplexityMeter password="" />);
    expect(screen.getByText(/Empty/i)).toBeInTheDocument();
  });

  it('displays Weak when password is short', () => {
    render(<PasswordComplexityMeter password="abc" />);
    expect(screen.getByText(/Weak/i)).toBeInTheDocument();
  });

  it('displays Institutional Grade when all requirements are met', () => {
    render(<PasswordComplexityMeter password="V3riTrust!2025" />);
    expect(screen.getByText(/Institutional Grade/i)).toBeInTheDocument();
  });
});
