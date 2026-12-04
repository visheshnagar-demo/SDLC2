import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { DocumentUploadStep } from './pages/customer/DocumentUploadStep';
import { BiometricCheckStep } from './pages/customer/BiometricCheckStep';
import { SystemConfigPanel } from './pages/admin/SystemConfigPanel';

describe('TrustID Digital Identity Verification Platform', () => {
  it('renders the brand title and navbar correctly', () => {
    render(
      <AuthProvider>
        <App />
      </AuthProvider>
    );

    const brandTitles = screen.getAllByText(/TrustID/i);
    expect(brandTitles.length).toBeGreaterThan(0);
    const precisionBadges = screen.getAllByText(/Precision Trust/i);
    expect(precisionBadges.length).toBeGreaterThan(0);
  });

  it('allows navigating to the Compliance Workbench tab', () => {
    render(
      <AuthProvider>
        <App />
      </AuthProvider>
    );

    const complianceButtons = screen.getAllByRole('button', { name: /Compliance/i });
    expect(complianceButtons.length).toBeGreaterThan(0);
    fireEvent.click(complianceButtons[0]);

    const headers = screen.getAllByText(/Compliance/i);
    expect(headers.length).toBeGreaterThan(0);
  });

  it('allows navigating to the Admin & Audit Trail tab', () => {
    render(
      <AuthProvider>
        <App />
      </AuthProvider>
    );

    const adminButtons = screen.getAllByRole('button', { name: /Admin/i });
    expect(adminButtons.length).toBeGreaterThan(0);
    fireEvent.click(adminButtons[0]);

    const adminHeaders = screen.getAllByText(/Admin/i);
    expect(adminHeaders.length).toBeGreaterThan(0);
  });

  it('allows navigating to the B2B Developer Console tab', () => {
    render(
      <AuthProvider>
        <App />
      </AuthProvider>
    );

    const partnerButtons = screen.getAllByRole('button', { name: /B2B/i });
    expect(partnerButtons.length).toBeGreaterThan(0);
    fireEvent.click(partnerButtons[0]);

    const b2bHeaders = screen.getAllByText(/B2B Partner API/i);
    expect(b2bHeaders.length).toBeGreaterThan(0);
  });

  it('renders DocumentUploadStep and handles document type selection', () => {
    render(
      <DocumentUploadStep
        applicationId="test-app-123"
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    expect(screen.getByText(/Step 1: Identity Document & OCR Extraction/i)).toBeInTheDocument();
    expect(screen.getByText('Passport')).toBeInTheDocument();
    expect(screen.getByText("Driver's License")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Driver's License"));
    expect(screen.getByText("Driver's License")).toBeInTheDocument();
  });

  it('renders BiometricCheckStep with 3D liveness guidance', () => {
    render(
      <BiometricCheckStep
        applicationId="test-app-123"
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    expect(screen.getByText(/Step 2: 3D Biometric Liveness/i)).toBeInTheDocument();
    const startButtons = screen.getAllByRole('button', { name: /Start Biometric Check/i });
    expect(startButtons.length).toBeGreaterThan(0);
  });

  it('renders SystemConfigPanel threshold sliders', () => {
    render(<SystemConfigPanel />);

    expect(screen.getByText(/Verification Risk & Rule Threshold Calibration/i)).toBeInTheDocument();
    expect(screen.getByText(/3D Liveness Detection Pass Threshold/i)).toBeInTheDocument();
    expect(screen.getByText(/1:1 Facial Match Cosine Similarity/i)).toBeInTheDocument();
  });
});
