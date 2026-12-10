import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './views/LoginPage';
import RegisterPage from './views/RegisterPage';
import ForgotPasswordPage from './views/ForgotPasswordPage';
import ResetPasswordPage from './views/ResetPasswordPage';
import UserProfilePage from './views/UserProfilePage';
import AppLayout from './components/layout/AppLayout';
import { FileText, Camera, CheckSquare, History, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Generic placeholder for subsequent child scrums
const PipelinePlaceholder = ({ title, scrumCode, phase, description, icon: Icon }) => (
  <AppLayout>
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">{title}</h1>
          <p className="text-sm text-text-secondary mt-1">{description}</p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
          {scrumCode} &bull; {phase}
        </span>
      </div>

      <div className="bg-surface-lowest rounded-xl border border-outline-variant/60 p-12 text-center max-w-xl mx-auto space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
          <Icon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-on-surface">{title} Module</h2>
        <p className="text-sm text-text-secondary leading-relaxed">
          This downstream stage is scheduled in the Epic roadmap ({scrumCode}). User authentication and JWT session token generation ({scrumCode === 'SCRUM-543-A' ? 'Current' : 'SCRUM-543-A'}) are fully implemented and verified.
        </p>
        <div className="pt-4">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Security & Profile
          </Link>
        </div>
      </div>
    </div>
  </AppLayout>
);

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Authenticated Routes */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <UserProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documents"
        element={
          <ProtectedRoute>
            <PipelinePlaceholder
              title="Identity Document OCR"
              scrumCode="SCRUM-543-B"
              phase="Phase 2"
              description="Upload ID Cards, Passports, and Driver Licenses for automated MRZ/OCR extraction."
              icon={FileText}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/biometrics"
        element={
          <ProtectedRoute>
            <PipelinePlaceholder
              title="Biometric Face Liveness Check"
              scrumCode="SCRUM-543-C"
              phase="Phase 3"
              description="AI-powered 3D facial liveness verification and anti-spoofing matching against ID photo."
              icon={Camera}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/compliance"
        element={
          <ProtectedRoute>
            <PipelinePlaceholder
              title="Compliance Officer Review Queue"
              scrumCode="SCRUM-543-D"
              phase="Phase 4"
              description="Officer portal to inspect flagged applications, AML watchlists, and manual overrides."
              icon={CheckSquare}
            />
          </ProtectedRoute>
        }
      />
      <Route
        path="/audit"
        element={
          <ProtectedRoute>
            <PipelinePlaceholder
              title="Administrator Audit Trail"
              scrumCode="SCRUM-543-E"
              phase="Phase 5"
              description="Full tamper-proof audit trail for regulatory compliance and security forensic inspection."
              icon={History}
            />
          </ProtectedRoute>
        }
      />

      {/* Fallback Redirection */}
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? '/profile' : '/login'} replace />}
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
