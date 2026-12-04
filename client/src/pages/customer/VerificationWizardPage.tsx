import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { documentApi } from '../../api/documentApi';
import { VerificationApplication, ProcessOcrResponse, BiometricVerifyResponse } from '../../types/verification';
import { DocumentUploadStep } from './DocumentUploadStep';
import { BiometricCheckStep } from './BiometricCheckStep';
import { StatusPage } from './StatusPage';
import { FileText, Camera, CheckCircle2, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';

interface VerificationWizardPageProps {
  onViewAudit?: () => void;
}

export const VerificationWizardPage: React.FC<VerificationWizardPageProps> = ({ onViewAudit }) => {
  const { user } = useAuth();
  const [step, setStep] = useState<number>(1);
  const [application, setApplication] = useState<VerificationApplication | null>(null);
  const [ocrData, setOcrData] = useState<ProcessOcrResponse | null>(null);
  const [biometricData, setBiometricData] = useState<BiometricVerifyResponse | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    initApplication();
  }, [user]);

  const initApplication = async () => {
    setIsInitializing(true);
    try {
      const app = await documentApi.createApplication('EXT-REF-' + Date.now());
      setApplication(app);
    } catch (e) {
      console.warn('Init verification application fallback:', e);
      setApplication({
        id: '987e6543-e89b-12d3-a456-' + Math.floor(100000000000 + Math.random() * 900000000000),
        userId: user?.id || '123e4567-e89b-12d3-a456-426614174000',
        externalReferenceId: 'EXT-REF-AUTO',
        status: 'SUBMITTED',
        createdAt: new Date().toISOString(),
      });
    } finally {
      setIsInitializing(false);
    }
  };

  const handleOcrComplete = (data: ProcessOcrResponse) => {
    setOcrData(data);
    setStep(2);
  };

  const handleBiometricComplete = (data: BiometricVerifyResponse) => {
    setBiometricData(data);
    if (application) {
      setApplication({
        ...application,
        status: data.livenessPassed && data.facialMatchPassed ? 'APPROVED' : 'FLAGGED',
        riskScore: data.livenessPassed && data.facialMatchPassed ? 0.08 : 0.74,
        riskTier: data.livenessPassed && data.facialMatchPassed ? 'LOW' : 'HIGH',
      });
    }
    setStep(3);
  };

  const handleReset = () => {
    setOcrData(null);
    setBiometricData(null);
    setStep(1);
    initApplication();
  };

  const steps = [
    { num: 1, title: 'Document & OCR', icon: FileText, desc: 'Passport / ID Scan' },
    { num: 2, title: 'Biometrics & 3D Liveness', icon: Camera, desc: 'Face Recognition' },
    { num: 3, title: 'Verification Result', icon: CheckCircle2, desc: 'Risk & Audit Proof' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-1.5 bg-white/10 rounded-lg backdrop-blur-sm">
                <ShieldCheck className="w-5 h-5 text-white" />
              </span>
              <h1 className="text-xl font-bold tracking-tight">Digital Identity Onboarding Wizard</h1>
            </div>
            <p className="text-xs text-blue-100 mt-1 max-w-xl">
              Automated ICAO-compliant document OCR parsing and ISO/IEC 30107 Level 2 biometric presentation attack detection.
            </p>
          </div>
          <div className="hidden sm:block text-right">
            <span className="text-[11px] font-semibold bg-white/20 px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm">
              AES-256-GCM Secure
            </span>
          </div>
        </div>
      </div>

      {/* Stepper Progress Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-3 gap-2">
          {steps.map((s) => {
            const Icon = s.icon;
            const isDone = step > s.num;
            const isCurrent = step === s.num;
            return (
              <div
                key={s.num}
                className={`flex items-center space-x-3 p-2 rounded-lg transition-colors ${
                  isCurrent
                    ? 'bg-blue-50 border border-blue-200'
                    : isDone
                    ? 'bg-slate-50'
                    : 'opacity-50'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : s.num}
                </div>
                <div className="hidden sm:block">
                  <div className={`text-xs font-semibold ${isCurrent ? 'text-blue-900' : 'text-slate-700'}`}>
                    {s.title}
                  </div>
                  <div className="text-[10px] text-slate-400">{s.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Wizard Content Step */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[460px]">
        {step === 1 && (
          <DocumentUploadStep
            applicationId={application?.id || 'app-default'}
            onComplete={handleOcrComplete}
            onBack={() => {}}
          />
        )}

        {step === 2 && (
          <BiometricCheckStep
            applicationId={application?.id || 'app-default'}
            onComplete={handleBiometricComplete}
            onBack={() => setStep(1)}
          />
        )}

        {step === 3 && (
          <StatusPage
            application={application}
            ocrData={ocrData}
            biometricData={biometricData}
            onReset={handleReset}
            onViewAudit={onViewAudit}
          />
        )}
      </div>
    </div>
  );
};

export default VerificationWizardPage;
