import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, Camera, ArrowRight, ShieldCheck, Lock } from 'lucide-react';

export const VerificationJourneyStepper: React.FC = () => {
  const steps = [
    {
      id: 1,
      title: 'Customer Registration & Profile',
      subtitle: 'Account created with Argon2id credentials & AES-256 PII profile',
      status: 'COMPLETED',
      icon: ShieldCheck,
      actionText: 'Completed',
      actionUrl: null,
    },
    {
      id: 2,
      title: 'Identity Document Upload & OCR',
      subtitle: 'Upload Passport or Driver License for automated MRZ/OCR extraction',
      status: 'IN_PROGRESS',
      icon: FileText,
      actionText: 'Upload Document',
      actionUrl: '/verify',
    },
    {
      id: 3,
      title: '3D Biometric Liveness Verification',
      subtitle: 'Perform real-time anti-spoofing facial match against ID photo',
      status: 'PENDING',
      icon: Camera,
      actionText: 'Start Biometrics',
      actionUrl: '/verify',
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Digital KYC Verification Journey</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Complete all onboarding milestones to unlock institutional identity credentials
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg border border-amber-200">
          Step 1 of 3 Complete
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((step) => {
          const Icon = step.icon;
          const isDone = step.status === 'COMPLETED';
          const isCurrent = step.status === 'IN_PROGRESS';

          return (
            <div
              key={step.id}
              className={`p-5 rounded-xl border transition flex flex-col justify-between ${
                isDone
                  ? 'bg-emerald-50/50 border-emerald-200 text-slate-900'
                  : isCurrent
                  ? 'bg-blue-50/50 border-blue-200 text-slate-900 shadow-sm ring-1 ring-blue-400'
                  : 'bg-slate-50/60 border-slate-200 text-slate-500'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${
                      isDone
                        ? 'bg-emerald-100 text-emerald-800'
                        : isCurrent
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {step.status.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 mb-1">{step.title}</h3>
                <p className="text-xs text-slate-500">{step.subtitle}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                {step.actionUrl ? (
                  <Link
                    to={step.actionUrl}
                    className="inline-flex items-center space-x-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 transition"
                  >
                    <span>{step.actionText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VerificationJourneyStepper;
