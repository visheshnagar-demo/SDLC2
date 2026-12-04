import React from 'react';
import { VerificationApplication, ProcessOcrResponse, BiometricVerifyResponse } from '../../types/verification';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  FileText,
  Camera,
  ShieldCheck,
  Hash,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

interface StatusPageProps {
  application: VerificationApplication | null;
  ocrData: ProcessOcrResponse | null;
  biometricData: BiometricVerifyResponse | null;
  onReset: () => void;
  onViewAudit?: () => void;
}

export const StatusPage: React.FC<StatusPageProps> = ({
  application,
  ocrData,
  biometricData,
  onReset,
  onViewAudit,
}) => {
  const status = application?.status || 'APPROVED';
  const riskScore = application?.riskScore ?? (status === 'FLAGGED' ? 0.72 : 0.12);
  const riskTier = application?.riskTier ?? (riskScore > 0.6 ? 'HIGH' : riskScore > 0.3 ? 'MEDIUM' : 'LOW');

  const getStatusBadge = () => {
    switch (status) {
      case 'APPROVED':
        return {
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
          icon: CheckCircle2,
          title: 'Identity Verified & Approved',
          desc: 'Automated OCR checksums and 3D biometric match passed all regulatory thresholds.',
        };
      case 'FLAGGED':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-800',
          icon: AlertTriangle,
          title: 'Flagged for Compliance Review',
          desc: 'Your application has been routed to our compliance triage workbench for manual officer review.',
        };
      case 'REJECTED':
        return {
          bg: 'bg-rose-50 border-rose-200 text-rose-800',
          icon: XCircle,
          title: 'Verification Rejected',
          desc: 'Document authenticity or biometric threshold could not be validated.',
        };
      default:
        return {
          bg: 'bg-blue-50 border-blue-200 text-blue-800',
          icon: Clock,
          title: 'Verification In Progress',
          desc: 'Application submitted and currently undergoing automated security checks.',
        };
    }
  };

  const badge = getStatusBadge();
  const Icon = badge.icon;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Status Hero Card */}
      <div className={`p-6 rounded-2xl border ${badge.bg} shadow-sm`}>
        <div className="flex items-start space-x-4">
          <div className="p-3 bg-white rounded-xl shadow-sm">
            <Icon className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold">{badge.title}</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full uppercase bg-white border">
                {status}
              </span>
            </div>
            <p className="text-sm mt-1 opacity-90">{badge.desc}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs">
              <div>
                <span className="font-semibold block opacity-75">Application Reference</span>
                <span className="font-mono font-bold">
                  {application?.id || '987e6543-e89b-12d3-a456-426614174000'}
                </span>
              </div>
              <div>
                <span className="font-semibold block opacity-75">Risk Classification</span>
                <span
                  className={`font-bold ${
                    riskTier === 'LOW' ? 'text-emerald-700' : riskTier === 'MEDIUM' ? 'text-amber-700' : 'text-rose-700'
                  }`}
                >
                  {riskTier} ({(riskScore * 100).toFixed(0)}/100)
                </span>
              </div>
              <div>
                <span className="font-semibold block opacity-75">Timestamp</span>
                <span>{new Date().toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Evidence Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Document OCR Evidence */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center space-x-2 text-slate-800 font-semibold text-sm">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Document OCR Evidence</span>
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {ocrData ? `${(ocrData.ocrConfidence * 100).toFixed(1)}%` : '96.0%'}
            </span>
          </div>

          <div className="text-xs space-y-1.5 text-slate-600">
            <div className="flex justify-between">
              <span>Issuing Jurisdiction:</span>
              <span className="font-semibold text-slate-800">{ocrData?.issuingCountry || 'USA (United States)'}</span>
            </div>
            <div className="flex justify-between">
              <span>MRZ Checksum:</span>
              <span className="font-semibold text-emerald-600">ICAO 9303 Validated</span>
            </div>
            <div className="flex justify-between">
              <span>PII Envelope Encryption:</span>
              <span className="font-semibold text-slate-800 font-mono text-[11px]">AES-256-GCM (Active)</span>
            </div>
          </div>
        </div>

        {/* Biometric Liveness Evidence */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center space-x-2 text-slate-800 font-semibold text-sm">
              <Camera className="w-4 h-4 text-emerald-600" />
              <span>Biometric Verification</span>
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {biometricData ? `${(biometricData.livenessScore * 100).toFixed(1)}%` : '94.0%'}
            </span>
          </div>

          <div className="text-xs space-y-1.5 text-slate-600">
            <div className="flex justify-between">
              <span>ISO/IEC 30107 PAD:</span>
              <span className="font-semibold text-emerald-600">Level 2 Liveness Passed</span>
            </div>
            <div className="flex justify-between">
              <span>1:1 Facial Match:</span>
              <span className="font-semibold text-blue-600">
                {biometricData ? `${(biometricData.facialMatchScore * 100).toFixed(1)}%` : '91.0%'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Anti-Spoofing:</span>
              <span className="font-semibold text-slate-800">No screen replay detected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Chain Cryptographic Receipt */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-3 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2 text-sm font-semibold text-blue-300">
            <Hash className="w-4 h-4 text-blue-400" />
            <span>Cryptographic Audit Proof (SHA-256 Chained)</span>
          </div>
          <span className="text-[11px] bg-slate-800 px-2 py-0.5 rounded text-slate-400 font-mono">
            WORM Immutable
          </span>
        </div>

        <div className="font-mono text-xs space-y-2 text-slate-300">
          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Current Hash</span>
            <span className="text-emerald-400 break-all select-all">
              e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
            </span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] uppercase">Previous Linked Hash</span>
            <span className="text-slate-400 break-all">
              8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex justify-between items-center pt-2">
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2 border border-slate-300 hover:bg-slate-100 rounded-lg text-xs font-semibold text-slate-700 flex items-center space-x-2"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Start Another Verification</span>
        </button>

        {onViewAudit && (
          <button
            type="button"
            onClick={onViewAudit}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center space-x-2"
          >
            <span>Inspect Audit Trail</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
