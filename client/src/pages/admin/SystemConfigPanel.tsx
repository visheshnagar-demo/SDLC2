import React, { useState } from 'react';
import { Sliders, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { adminApi } from '../../api/adminApi';

export const SystemConfigPanel: React.FC = () => {
  const [livenessThreshold, setLivenessThreshold] = useState<number>(0.85);
  const [faceMatchThreshold, setFaceMatchThreshold] = useState<number>(0.80);
  const [riskTierThreshold, setRiskTierThreshold] = useState<number>(0.60);
  const [saving, setSaving] = useState<boolean>(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(null);
    setError(null);

    try {
      await adminApi.updateConfiguration('BIOMETRIC_LIVENESS_THRESHOLD', livenessThreshold.toString());
      await adminApi.updateConfiguration('FACIAL_MATCH_THRESHOLD', faceMatchThreshold.toString());
      await adminApi.updateConfiguration('RISK_FLAG_THRESHOLD', riskTierThreshold.toString());
      setSuccess('System calibration thresholds updated and cryptographically committed.');
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.message || 'Failed to update system parameters.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
          <Sliders className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Verification Engine Threshold Calibrator</h3>
          <p className="text-xs text-slate-500">
            Tune AI/ML biometric sensitivity and automated risk triage cutoffs.
          </p>
        </div>
      </div>

      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSaveConfig} className="space-y-5">
        <div>
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
            <span>3D Biometric Liveness Cutoff</span>
            <span className="font-mono text-blue-600 font-bold">{(livenessThreshold * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.50"
            max="0.99"
            step="0.01"
            value={livenessThreshold}
            onChange={(e) => setLivenessThreshold(parseFloat(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <span className="text-[11px] text-slate-400">
            Target ISO/IEC 30107 Presentation Attack Detection score (Recommended: &gt;= 85%).
          </span>
        </div>

        <div>
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
            <span>1:1 Facial Match Confidence Cutoff</span>
            <span className="font-mono text-blue-600 font-bold">{(faceMatchThreshold * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.50"
            max="0.99"
            step="0.01"
            value={faceMatchThreshold}
            onChange={(e) => setFaceMatchThreshold(parseFloat(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <span className="text-[11px] text-slate-400">
            Cosine distance embedding threshold against identity document photo.
          </span>
        </div>

        <div>
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
            <span>Automated Flagging Risk Threshold</span>
            <span className="font-mono text-amber-600 font-bold">{(riskTierThreshold * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.30"
            max="0.90"
            step="0.05"
            value={riskTierThreshold}
            onChange={(e) => setRiskTierThreshold(parseFloat(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
          <span className="text-[11px] text-slate-400">
            Applications scoring above this threshold trigger automatic manual compliance routing.
          </span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition shadow-sm disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Apply Calibration Parameters'}</span>
        </button>
      </form>
    </div>
  );
};

export default SystemConfigPanel;
