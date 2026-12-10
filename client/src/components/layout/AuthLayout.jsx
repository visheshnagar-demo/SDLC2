import React from 'react';
import { Shield, CheckCircle, Lock, Award } from 'lucide-react';

const AuthLayout = ({ children, title, subtitle, bannerHeadline, bannerSubtext }) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background text-on-background">
      {/* Left / Top Branding Sidebar */}
      <div className="lg:w-5/12 bg-primary text-on-primary p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        {/* Background Decorative Gradient Blobs */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-primary-container/40 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-secondary/30 blur-3xl pointer-events-none" />

        {/* Top Header Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center border border-white/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">VeriID</span>
            <span className="text-xs block text-slate-300 font-medium">Identity Verification Suite</span>
          </div>
        </div>

        {/* Center Marketing Value Props */}
        <div className="my-10 lg:my-auto relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-emerald-300 border border-white/10">
            <Award className="w-3.5 h-3.5" />
            <span>Bank-Grade Security</span>
          </div>

          <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            {bannerHeadline || 'Next-Gen Digital Identity Verification Platform'}
          </h2>

          <p className="text-slate-300 text-sm lg:text-base leading-relaxed">
            {bannerSubtext || 'Secure biometric onboarding, automated document OCR, and real-time compliance screening built for modern fintechs.'}
          </p>

          <div className="space-y-3 pt-4">
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Stateless HMAC-SHA256 JWT Authentication</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <Lock className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>BCrypt Salted Password Hashing & Auditing</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-200">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Full Regulatory Compliance & Immutable Audit Logs</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-xs text-slate-400 relative z-10 pt-4 border-t border-white/10 flex justify-between items-center">
          <span>&copy; {new Date().getFullYear()} VeriID Security Inc.</span>
          <span>SOC2 Type II Certified</span>
        </div>
      </div>

      {/* Right / Main Content Area */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 py-8 lg:p-12">
        <div className="w-full max-w-md">
          {title && (
            <div className="mb-6 text-center">
              <h1 className="text-2xl lg:text-3xl font-bold text-on-background tracking-tight">{title}</h1>
              {subtitle && <p className="mt-2 text-sm text-text-secondary">{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
