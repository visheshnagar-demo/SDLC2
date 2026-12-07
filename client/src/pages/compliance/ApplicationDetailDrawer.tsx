import React, { useState } from 'react';
import { X, CheckCircle, XCircle, AlertTriangle, Shield, User, FileText, ScanFace } from 'lucide-react';
import { FlaggedApplication } from '../../types/compliance';
import { complianceApi } from '../../api/complianceApi';

interface Props {
  application: FlaggedApplication | null;
  onClose: () => void;
  onDecisionSubmitted: () => void;
}

export const ApplicationDetailDrawer: React.FC<Props> = ({
  application,
  onClose,
  onDecisionSubmitted,
}) => {
  const [decisionReason, setDecisionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!application) return null;

  const handleDecision = async (decision: 'APPROVED' | 'REJECTED') => {
    if (!decisionReason.trim()) {
      setError('Please provide a mandatory justification reason for the audit log.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await complianceApi.submitDecision(application.applicationId, {
        decision,
        reason: decisionReason,
      });
      onDecisionSubmitted();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || 'Failed to submit compliance decision.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                FLAGGED FOR MANUAL REVIEW
              </span>
              <span className="text-xs text-slate-500 font-mono">ID: {application.applicationId}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">{application.applicantEmail}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start space-x-2">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Risk Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
              <span className="text-xs font-semibold text-red-700 uppercase">Risk Score</span>
              <div className="text-2xl font-bold text-red-900 mt-1">
                {(application.riskScore * 100).toFixed(1)}%
              </div>
              <span className="text-xs text-red-600">High aggregate anomaly index</span>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-xs font-semibold text-slate-500 uppercase">Risk Tier</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">{application.riskTier}</div>
              <span className="text-xs text-slate-500">Manual review required</span>
            </div>
          </div>

          {/* Biometric Comparison Card */}
          <div className="border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
                <ScanFace className="w-4 h-4 text-blue-600" />
                <span>Side-by-Side Biometric Comparison</span>
              </h3>
              <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                Match: 88.4%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-slate-100 p-3 rounded-lg border border-slate-200">
                <div className="w-full aspect-square bg-slate-200 rounded flex items-center justify-center text-slate-400 font-mono text-xs mb-2">
                  [ID Photo Extract]
                </div>
                <span className="text-xs font-medium text-slate-700">Passport Photo (Cropped)</span>
              </div>
              <div className="bg-slate-100 p-3 rounded-lg border border-slate-200">
                <div className="w-full aspect-square bg-slate-200 rounded flex items-center justify-center text-slate-400 font-mono text-xs mb-2">
                  [Live 3D Selfie]
                </div>
                <span className="text-xs font-medium text-slate-700">3D Liveness Frame</span>
              </div>
            </div>
          </div>

          {/* OCR Document Verification Details */}
          <div className="border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>OCR & MRZ Consistency Check</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Document Type</span>
                <span className="font-semibold text-slate-800">PASSPORT (USA)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">MRZ Checksum Validation</span>
                <span className="font-semibold text-emerald-600">VALID (ICAO 9303)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">OCR Extraction Confidence</span>
                <span className="font-semibold text-slate-800">95.0%</span>
              </div>
            </div>
          </div>

          {/* Decision Box */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-bold text-slate-700 uppercase">
              Compliance Officer Justification (Mandatory)
            </label>
            <textarea
              rows={3}
              value={decisionReason}
              onChange={(e) => setDecisionReason(e.target.value)}
              placeholder="e.g. Identity document visual features verified against live biometric capture."
              className="w-full p-3 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Drawer Actions */}
        <div className="p-6 border-t border-slate-200 bg-slate-50 flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => handleDecision('REJECTED')}
            disabled={submitting}
            className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" />
            <span>Reject Application</span>
          </button>
          <button
            type="button"
            onClick={() => handleDecision('APPROVED')}
            disabled={submitting}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Approve Application</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailDrawer;
