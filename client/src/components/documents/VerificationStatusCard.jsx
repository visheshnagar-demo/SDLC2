import React from 'react';
import {
  Shield,
  ShieldCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  FileText,
  Camera,
  UserCheck,
  Award
} from 'lucide-react';
import { Link } from 'react-router-dom';

const VerificationStatusCard = ({
  application,
  documentsCount,
  onRefresh,
  isRefreshing,
}) => {
  const status = application?.status || 'PENDING';
  const riskScore = application?.risk_score ?? application?.riskScore ?? 0.0;
  const appId = application?.id || 'VERIF-AUTO-INIT';

  const getStatusDisplay = (st) => {
    switch (st?.toUpperCase()) {
      case 'APPROVED':
        return {
          label: 'Application Approved',
          color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          badgeIcon: CheckCircle2,
          description: 'Identity verification cleared. Account is fully verified.',
        };
      case 'FLAGGED':
      case 'IN_REVIEW':
        return {
          label: 'In Compliance Review',
          color: 'bg-amber-50 text-amber-800 border-amber-200',
          badgeIcon: Clock,
          description: 'Documents received. A compliance officer is reviewing your submission.',
        };
      case 'REJECTED':
        return {
          label: 'Application Rejected',
          color: 'bg-red-50 text-red-700 border-red-200',
          badgeIcon: XCircle,
          description: 'Document criteria not met. Please re-upload valid government ID.',
        };
      case 'PENDING':
      default:
        return {
          label: 'Documentation In Progress',
          color: 'bg-blue-50 text-blue-700 border-blue-200',
          badgeIcon: Shield,
          description: 'Upload your identity documents to complete Stage 2 verification.',
        };
    }
  };

  const statusInfo = getStatusDisplay(status);
  const StatusIcon = statusInfo.badgeIcon;

  const steps = [
    { name: '1. Registration', status: 'completed' },
    { name: '2. Document OCR', status: documentsCount > 0 ? 'completed' : 'active' },
    { name: '3. Biometric Selfie', status: documentsCount > 0 ? 'active' : 'upcoming' },
    { name: '4. Decision', status: 'upcoming' },
  ];

  return (
    <div className="bg-surface-lowest rounded-xl border border-outline-variant/60 shadow-sm p-6 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold text-sm shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-on-surface">Identity Verification Workflow</h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusInfo.color}`}
              >
                <StatusIcon className="w-3.5 h-3.5" /> {statusInfo.label}
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              Application ID: <span className="font-mono text-on-surface">{appId}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant text-xs font-semibold text-text-secondary hover:text-on-surface hover:bg-surface-low transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          )}

          {documentsCount > 0 && (
            <Link
              to="/biometrics"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-container transition shadow-sm"
            >
              <span>Next: Biometric Check</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Progress Stepper */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-text-secondary">
          <span>Verification Pipeline Stages</span>
          <span className="text-primary font-bold">
            {documentsCount > 0 ? '50% Completed' : '25% Completed'}
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {steps.map((st, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg border flex items-center gap-2.5 transition-all ${
                st.status === 'completed'
                  ? 'border-emerald-300 bg-emerald-50/40 text-emerald-800'
                  : st.status === 'active'
                  ? 'border-primary bg-primary/5 text-primary font-bold ring-1 ring-primary/20'
                  : 'border-outline-variant/40 bg-background text-text-secondary opacity-70'
              }`}
            >
              {st.status === 'completed' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : st.status === 'active' ? (
                <div className="w-2.5 h-2.5 rounded-full bg-primary animate-ping shrink-0" />
              ) : (
                <div className="w-2.5 h-2.5 rounded-full bg-slate-300 shrink-0" />
              )}
              <span className="text-xs truncate">{st.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Highlights Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <div className="p-3.5 rounded-xl border border-outline-variant/60 bg-background">
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
            Documents Uploaded
          </p>
          <p className="text-xl font-bold font-mono text-on-surface mt-1">{documentsCount}</p>
          <p className="text-[10px] text-text-secondary mt-0.5">ID photo scans on file</p>
        </div>

        <div className="p-3.5 rounded-xl border border-outline-variant/60 bg-background">
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
            Risk & Fraud Score
          </p>
          <p className="text-xl font-bold font-mono text-emerald-600 mt-1">
            {riskScore.toFixed(2)}
          </p>
          <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">Low Risk Assessment</p>
        </div>

        <div className="p-3.5 rounded-xl border border-outline-variant/60 bg-background">
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
            Encryption & Security
          </p>
          <p className="text-sm font-bold text-on-surface mt-1.5 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-primary" /> AES-256 Vault
          </p>
          <p className="text-[10px] text-text-secondary mt-0.5">PII masked and encrypted at rest</p>
        </div>
      </div>
    </div>
  );
};

export default VerificationStatusCard;
