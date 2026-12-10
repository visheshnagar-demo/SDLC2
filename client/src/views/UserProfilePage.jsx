import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/layout/AppLayout';
import AccountInfoCard from '../components/auth/AccountInfoCard';
import TokenStatusCard from '../components/auth/TokenStatusCard';
import SecurityAuditTable from '../components/auth/SecurityAuditTable';
import { ShieldCheck, ArrowRight, FileText, Camera, CheckSquare } from 'lucide-react';

const UserProfilePage = () => {
  const { user, token, isAuthenticated, isLoading, refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-xs text-text-secondary font-medium">Validating JWT Session...</p>
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      {/* Page Title & Status Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">
            User Security & Profile
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Welcome back, <span className="font-semibold text-on-surface">{user?.full_name || 'Customer'}</span>. Manage your authentication credentials and session tokens.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold self-start md:self-auto">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Authenticated Session Active</span>
        </div>
      </div>

      {/* Grid of Profile & Token Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AccountInfoCard user={user} />
        <TokenStatusCard token={token} onRefresh={refreshUser} />
      </div>

      {/* Pipeline Navigation / Verification Next Steps Banner */}
      <div className="p-6 rounded-xl bg-gradient-to-r from-primary to-primary-container text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20 text-white inline-block">
              Verification Pipeline
            </span>
            <h2 className="text-xl font-bold">Ready to complete your identity verification?</h2>
            <p className="text-xs text-slate-200 max-w-2xl leading-relaxed">
              Your account has been successfully registered and authenticated under SCRUM-546. Proceed with document upload and facial biometric validation in subsequent pipeline stages.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/documents')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-primary font-bold text-xs hover:bg-slate-100 shadow transition"
            >
              <FileText className="w-4 h-4 text-primary" />
              <span>Document OCR (Phase 2)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Immutable Security Audit Trail */}
      <SecurityAuditTable user={user} />
    </AppLayout>
  );
};

export default UserProfilePage;
