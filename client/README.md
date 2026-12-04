# Digital Identity Verification Platform - Frontend

This is the React 18 + Vite frontend for the comprehensive Digital Identity Verification platform.

## Features
- **Customer Verification Wizard**: Multi-step registration, document upload with OCR extraction, and 3D biometric liveness verification.
- **Compliance Officer Workbench**: Flagged review queue, side-by-side inspection cards, and manual decision triage.
- **Admin Portal**: Tamper-evident immutable SHA-256 hash-chained audit trail and system threshold calibrations.
- **B2B Developer Console**: Partner API key and webhook management.

## Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   Ensure `.env` contains:
   ```env
   VITE_API_BASE_URL=http://localhost:8080
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

4. Run tests:
   ```bash
   npm run test
   ```

5. Build for production:
   ```bash
   npm run build
   ```
