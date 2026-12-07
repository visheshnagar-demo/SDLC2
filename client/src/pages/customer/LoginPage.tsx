import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, KeyRound, Award, CheckCircle2 } from 'lucide-react';
import { LoginForm } from '../../components/auth/LoginForm';

export const LoginPage: React.FC = () => {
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
                Secure Authentication Gateway
              </span>
            </div>
          </div>

          <div className="space-y-4 max-w-lg mt-6">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <Award className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              High-Assurance Identity Gateway
            </span>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight leading-tight">
              Welcome to VeriTrust Customer Portal
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Authenticate with your registered credentials to manage your identity profile, track real-time KYC compliance status, and manage active session tokens.
            </p>
          </div>

          <div className="mt-10 bg-slate-800/60 border border-slate-700/80 rounded-2xl p-5 space-y-3">
            <div className="flex items-center space-x-2 text-cyan-400 font-semibold text-sm">
              <KeyRound className="w-4 h-4" />
              <span>RS256 JWT Signed Sessions</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Sessions are cryptographically verified using asymmetric public/private key pairs and validated against Redis revocation sets.
            </p>
            <div className="pt-2 flex items-center space-x-4 text-xs text-slate-400">
              <span className="flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero-Trust Auth</span>
              </span>
              <span className="flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>MFA Supported</span>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span>VeriTrust Identity Systems</span>
          <span>Security Protocol v1.0</span>
        </div>
      </aside>

      {/* Main Login Form Content */}
      <main className="flex-1 bg-surface p-6 sm:p-10 lg:p-12 flex items-center justify-center">
        <div className="w-full max-w-[480px] bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Sign In to Your Account
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your verified email and password to authenticate
            </p>
          </div>

          <LoginForm />

          <div className="mt-6 pt-5 border-t border-slate-200 text-center text-sm text-slate-500">
            Need a new verification account?{' '}
            <Link to="/register" className="text-blue-600 hover:text-blue-800 font-semibold underline">
              Create an Account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
