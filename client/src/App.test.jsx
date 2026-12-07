import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from './App';

describe('App Component', () => {
  it('renders navbar brand header and initial route', () => {
    render(<App />);
    expect(screen.getByText('VeriTrust')).toBeInTheDocument();
  });
});
