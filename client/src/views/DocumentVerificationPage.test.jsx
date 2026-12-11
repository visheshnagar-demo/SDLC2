import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import DocumentUploadZone from '../components/documents/DocumentUploadZone';
import DocumentCard from '../components/documents/DocumentCard';
import OcrExtractionResults from '../components/documents/OcrExtractionResults';
import VerificationStatusCard from '../components/documents/VerificationStatusCard';
import DocumentVerificationPage from './DocumentVerificationPage';
import { AuthProvider } from '../context/AuthContext';

// Mock AuthContext
vi.mock('../context/AuthContext', () => ({
  AuthProvider: ({ children }) => <div>{children}</div>,
  useAuth: () => ({
    user: {
      id: 'c0a80101-8c0e-41f2-95e2-123456789abc',
      email: 'customer@example.com',
      full_name: 'Jane Doe',
      role: 'CUSTOMER',
    },
    isAuthenticated: true,
    isLoading: false,
    logout: vi.fn(),
  }),
}));

describe('DocumentUploadZone Tests', () => {
  it('renders document type options and upload zone', () => {
    render(<DocumentUploadZone onUpload={vi.fn()} isUploading={false} uploadProgress={0} />);
    expect(screen.getByText(/Upload Identity Document/i)).toBeInTheDocument();
    expect(screen.getByText('Passport')).toBeInTheDocument();
    expect(screen.getByText("Driver's License")).toBeInTheDocument();
    expect(screen.getByText('National ID Card')).toBeInTheDocument();
    expect(screen.getByText(/Click to upload or drag and drop/i)).toBeInTheDocument();
  });

  it('allows selecting different document types', () => {
    render(<DocumentUploadZone onUpload={vi.fn()} isUploading={false} uploadProgress={0} />);
    const dlButton = screen.getByText("Driver's License").closest('button');
    fireEvent.click(dlButton);
    expect(dlButton).toHaveClass('border-primary');
  });

  it('validates file type and displays error on unsupported file', () => {
    render(<DocumentUploadZone onUpload={vi.fn()} isUploading={false} uploadProgress={0} />);
    const fileInput = screen.getByTestId('document-file-input');
    const invalidFile = new File(['mock content'], 'test.txt', { type: 'text/plain' });

    fireEvent.change(fileInput, { target: { files: [invalidFile] } });
    expect(
      screen.getByText(/Unsupported file type. Please upload a JPEG, PNG, WEBP, or PDF/i)
    ).toBeInTheDocument();
  });

  it('accepts valid image file and displays ready for OCR', () => {
    // mock URL.createObjectURL
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock-preview-url');

    render(<DocumentUploadZone onUpload={vi.fn()} isUploading={false} uploadProgress={0} />);
    const fileInput = screen.getByTestId('document-file-input');
    const validFile = new File(['fake-png-binary'], 'passport_scan.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [validFile] } });
    expect(screen.getByText('passport_scan.png')).toBeInTheDocument();
    expect(screen.getByText(/Ready for OCR processing/i)).toBeInTheDocument();
  });
});

describe('DocumentCard Component Tests', () => {
  const mockDoc = {
    id: 'doc-12345',
    document_type: 'PASSPORT',
    document_number: 'P982348102',
    extracted_name: 'Jane Doe',
    ocr_status: 'SUCCESS',
    created_at: '2026-01-01T12:00:00Z',
  };

  it('renders document details and status badge', () => {
    render(<DocumentCard document={mockDoc} isSelected={false} onSelect={vi.fn()} />);
    expect(screen.getByText('PASSPORT')).toBeInTheDocument();
    expect(screen.getByText('P982348102')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText(/Extracted/i)).toBeInTheDocument();
  });

  it('calls onSelect when clicked', () => {
    const handleSelect = vi.fn();
    render(<DocumentCard document={mockDoc} isSelected={true} onSelect={handleSelect} />);
    fireEvent.click(screen.getByText('P982348102'));
    expect(handleSelect).toHaveBeenCalledWith(mockDoc);
  });
});

describe('OcrExtractionResults Component Tests', () => {
  const mockDoc = {
    id: 'doc-12345',
    document_type: 'PASSPORT',
    document_number: 'P982348102',
    extracted_name: 'Jane Doe',
    extracted_dob: '1990-05-14',
    ocr_status: 'SUCCESS',
    confidence_score: 98.9,
    ocr_raw_payload: {
      document_number: 'P982348102',
      extracted_name: 'Jane Doe',
    },
  };

  it('renders extracted fields correctly', () => {
    render(<OcrExtractionResults document={mockDoc} />);
    expect(screen.getByText('Extracted OCR Intelligence')).toBeInTheDocument();
    expect(screen.getByText('98.9%')).toBeInTheDocument();
    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('P982348102')).toBeInTheDocument();
    expect(screen.getByText('1990-05-14')).toBeInTheDocument();
  });

  it('toggles raw JSON inspector', () => {
    render(<OcrExtractionResults document={mockDoc} />);
    const inspectBtn = screen.getByText(/Inspect JSON/i);
    fireEvent.click(inspectBtn);
    expect(screen.getByText(/Raw OCR Payload Output/i)).toBeInTheDocument();
    expect(screen.getByText(/Hide Raw JSON/i)).toBeInTheDocument();
  });
});

describe('VerificationStatusCard Component Tests', () => {
  const mockApp = {
    id: 'app-98765-uuid',
    status: 'PENDING',
    risk_score: 5.25,
  };

  it('renders application status and stepper', () => {
    render(
      <MemoryRouter>
        <VerificationStatusCard application={mockApp} documentsCount={1} onRefresh={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByText(/Identity Verification Workflow/i)).toBeInTheDocument();
    expect(screen.getByText(/app-98765-uuid/i)).toBeInTheDocument();
    expect(screen.getByText('5.25')).toBeInTheDocument();
    expect(screen.getByText(/50% Completed/i)).toBeInTheDocument();
  });
});

describe('DocumentVerificationPage Full View Tests', () => {
  it('renders full document verification workflow view', async () => {
    render(
      <MemoryRouter>
        <DocumentVerificationPage />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1, name: /Identity Document Verification/i })).toBeInTheDocument();
    expect(screen.getAllByText(/SCRUM-543-B/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Upload Identity Document/i)).toBeInTheDocument();
  });
});
