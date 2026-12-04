import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, FileText, Camera, CheckCircle2, ArrowRight } from 'lucide-react';
import { DocumentUploadStep } from './DocumentUploadStep';
import { BiometricCheckStep } from './BiometricCheckStep';
import { useAuth } from '../../context/AuthContext';
import { verificationApi } from '../../services/api';

export const VerificationWizardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const [applicationId, setApplicationId] = useState<string>(() => {
    return localStorage.getItem('active_app_id') || '';
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initApp = async () => {
      if (!applicationId && user?.id) {
        setLoading(true);
        try {
          const app = await verificationApi.createApplication({
            userId: user.id,
            externalReferenceId: `EXT-${Date.now()}`,
          });
          if (app && app.id) {
            setApplicationId(app.id);
            localStorage.setItem('active_app_id', app.id);
          }
        } catch (e: any) {
          // If offline or mocked, generate client session ID
          const fallbackId = `app-${Date.now().toString(36)}`;
          setApplicationId(fallbackId);
          localStorage.setItem('active_app_id', fallbackId);
        } finally {
          setLoading(false);
        }
      }
    };
    initApp();
  }, [user?.id, applicationId]);

  const handleDocumentDone = () => {
    setStep(2);
  };

  const handleBiometricDone = () => {
    setStep(3);
    navigate('/status');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Stepper Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Identity Verification Wizard</h1>
            <p className="text-sm text-slate-500 mt-1">
              Complete the automated identity and biometric checks to verify your profile.
            </p>
          </div>
          <span className="text-xs font-mono bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200">
            App ID: {applicationId ? applicationId.slice(0, 13) + '...' : 'Generating...'}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <div
            className={`flex items-center space-x-3 p-3 rounded-xl border transition ${
              step >= 1
                ? 'border-blue-500 bg-blue-50/50 text-blue-800'
                : 'border-slate-200 text-slate-400'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                step > 1 ? 'bg-blue-600 text-white' : 'bg-blue-200 text-blue-800'
              }`}
            >
              1
            </div>
            <div>
              <div className="text-xs uppercase font-semibold">Step 1</div>
              <div className="text-sm font-medium">Document Upload & OCR</div>
            </div>
          </div>

          <div
            className={`flex items-center space-x-3 p-3 rounded-xl border transition ${
              step >= 2
                ? 'border-blue-500 bg-blue-50/50 text-blue-800'
                : 'border-slate-200 text-slate-400'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                step >= 2 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              2
            </div>
            <div>
              <div className="text-xs uppercase font-semibold">Step 2</div>
              <div className="text-sm font-medium">3D Biometric Liveness</div>
            </div>
          </div>
        </div>
      </div>

      {/* Step Content Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        {step === 1 && (
          <DocumentUploadStep
            applicationId={applicationId || 'demo-app-id'}
            onComplete={handleDocumentDone}
          />
        )}

        {step === 2 && (
          <BiometricCheckStep
            applicationId={applicationId || 'demo-app-id'}
            onComplete={handleBiometricDone}
          />
        )}
      </div>
    </div>
  );
};

export default VerificationWizardPage;
