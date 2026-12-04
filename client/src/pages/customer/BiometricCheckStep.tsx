import React, { useState } from 'react';
import { Camera, CheckCircle2, AlertCircle, ScanFace, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import { biometricApi, BiometricVerifyResponse } from '../../api/biometricApi';

interface Props {
  applicationId: string;
  onComplete: (data: BiometricVerifyResponse) => void;
}

export const BiometricCheckStep: React.FC<Props> = ({ applicationId, onComplete }) => {
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [biometricResult, setBiometricResult] = useState<BiometricVerifyResponse | null>(null);

  const handleStartLivenessScan = async () => {
    setCapturing(true);
    setError(null);

    try {
      const result = await biometricApi.verify({
        applicationId,
        selfieStoragePath: `biometrics/${applicationId}/selfie.jpg`,
      });

      setBiometricResult(result);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.message || 'Biometric verification failed.';
      setError(msg);
    } finally {
      setCapturing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-slate-900">Step 2: 3D Biometric Liveness & Face Match</h3>
        <p className="text-sm text-slate-500">
          Position your face inside the frame. The system will test for passive liveness and match your face with the uploaded ID photo.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start space-x-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="relative bg-slate-900 rounded-2xl overflow-hidden aspect-video flex items-center justify-center border border-slate-800 shadow-inner">
        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-4">
          <div className="w-48 h-48 rounded-full border-2 border-dashed border-blue-400/60 flex items-center justify-center relative animate-pulse">
            <ScanFace className="w-20 h-20 text-blue-400/80" />
            <div className="absolute top-0 right-0 p-1.5 bg-blue-600 rounded-full text-white">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>
          <span className="text-xs text-slate-300 mt-4 tracking-wide">
            {capturing ? 'Analyzing micro-expressions and depth...' : 'Ready for 3D Liveness Detection'}
          </span>
        </div>
      </div>

      {!biometricResult ? (
        <button
          type="button"
          onClick={handleStartLivenessScan}
          disabled={capturing}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
        >
          <Camera className="w-5 h-5" />
          <span>{capturing ? 'Verifying 3D Liveness...' : 'Capture Selfie & Verify Match'}</span>
        </button>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center space-x-2 text-emerald-800 font-semibold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Biometric Analysis Completed</span>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-white p-4 rounded-xl border border-emerald-100 text-xs">
            <div>
              <span className="text-slate-400 block">3D Liveness Score</span>
              <span className="font-semibold text-slate-800 text-sm">
                {(biometricResult.livenessScore * 100).toFixed(1)}%
              </span>
              <span className="text-[10px] text-emerald-600 font-medium block">
                {biometricResult.livenessPassed ? 'PASSED (>= 85%)' : 'FAILED'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Facial Match Score</span>
              <span className="font-semibold text-slate-800 text-sm">
                {(biometricResult.facialMatchScore * 100).toFixed(1)}%
              </span>
              <span className="text-[10px] text-emerald-600 font-medium block">
                {biometricResult.facialMatchPassed ? 'PASSED (>= 80%)' : 'FAILED'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onComplete(biometricResult)}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition shadow-sm text-sm"
          >
            Complete Verification Application &rarr;
          </button>
        </div>
      )}
    </div>
  );
};

export default BiometricCheckStep;
