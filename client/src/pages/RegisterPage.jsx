import React from 'react';
import { ShieldCheck, CheckCircle2, Lock, FileCheck } from 'lucide-react';
import RegisterForm from '../components/RegisterForm';

const RegisterPage = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-slate-50">
      {/* Brand & Security Showcase Aside */}
      <aside className="lg:w-5/12 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-lg bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-sky-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight block">VeriTrust Identity</span>
              <span className="text-xs text-sky-300">Identity Systems & Customer Verification</span>
            </div>
          </div>

          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            Institutional-Grade Digital Identity Verification
          </h1>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed">
            Create an encrypted account to seamlessly verify your identity documents, biometric liveness, and compliance credentials.
          </p>

          <div className="mt-8 space-y-4 text-xs text-slate-300">
            <div className="flex items-start gap-3">
              <div className="p-1 rounded bg-sky-500/20 text-sky-400 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block font-medium">Argon2id Memory-Hard Password Security</strong>
                <span>Protection against GPU/ASIC brute-force attacks with salted key derivation.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1 rounded bg-sky-500/20 text-sky-400 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block font-medium">Asymmetric RS256 Signed JWTs</strong>
                <span>Cryptographically verifiable bearer tokens with instantaneous revocations.</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1 rounded bg-sky-500/20 text-sky-400 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block font-medium">End-to-End PII Envelope Encryption</strong>
                <span>AES-256-GCM encrypted personally identifiable records compliant with KYC/AML mandates.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
          <span>VeriTrust Systems v1.0.0</span>
          <span>SOC2 & KYC Compliant</span>
        </div>
      </aside>

      {/* Main Registration Form */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <RegisterForm />
      </main>
    </div>
  );
};

export default RegisterPage;
