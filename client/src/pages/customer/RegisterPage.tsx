import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, KeyRound, Lock, CheckCircle2, Award, FileCheck } from 'lucide-react';
import { RegistrationForm } from '../../components/auth/RegistrationForm';

export const RegisterPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row antialiased">
      {/* Brand Hero Sidebar (2-Column Split) */}
      <aside className="relative lg:w-5/12 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white flex flex-col justify-between p-8 lg:p-12 shadow-xl border-r border-slate-800">
        <div>
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-white block">
                VeriTrust Identity
              </span>
              <span className="text-xs text-cyan-400 font-medium tracking-wider uppercase">
                Systems & Compliance
              </span>
            </div>
          </div>

          <div className="space-y-4 max-w-lg mt-6">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30">
              <Award className="w-3.5 h-3.5 mr-1.5 text-cyan-400" />
              Institutional-Grade Platform
            </span>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Institutional-Grade Identity Verification
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Create your unified verification account to initiate high-assurance KYC onboarding, automated document OCR extraction, and 3D biometric liveness matching.
            </p>
          </div>

          <div className="mt-10 space-y-3.5">
            <div className="flex items-start space-x-3">
              <div className="p-1.5 rounded-lg bg-blue-900/60 text-cyan-400 mt-0.5 border border-blue-700/50">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Argon2id Memory-Hard Hashing</h2>
                <p className="text-xs text-slate-400">
                  Password credentials hashed with memory-hard parameters resisting GPU/ASIC attacks.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-1.5 rounded-lg bg-blue-900/60 text-cyan-400 mt-0.5 border border-blue-700/50">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">RS256 Asymmetric Tokens</h2>
                <p className="text-xs text-slate-400">
                  Cryptographically signed JWT sessions with zero-trust token revocation.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-1.5 rounded-lg bg-blue-900/60 text-cyan-400 mt-0.5 border border-blue-700/50">
                <FileCheck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">AES-256-GCM Envelope Encryption</h2>
                <p className="text-xs text-slate-400">
                  PII data protected with hardware security module envelope encryption.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span>SOC2 Type II & GDPR Compliant</span>
          <span>Version 1.0.0</span>
        </div>
      </aside>

      {/* Main Form Content */}
      <main className="flex-1 bg-surface p-6 sm:p-10 lg:p-12 flex items-center justify-center">
        <div className="w-full max-w-[540px] bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Create Your Verification Account
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your identity details to register your customer profile
            </p>
          </div>

          <RegistrationForm />

          <div className="mt-6 pt-5 border-t border-slate-200 text-center text-sm text-slate-500">
            Already registered on VeriTrust?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-800 font-semibold underline">
              Sign In to Your Account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RegisterPage;
