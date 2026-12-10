import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../services/api';
import { Mail, Send, CheckCircle2, AlertCircle, ArrowLeft, KeyRound } from 'lucide-react';

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resetToken, setResetToken] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setResetToken(null);

    if (!email.trim()) {
      setError('Please provide your registered email address.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await authApi.forgotPassword(email.trim());
      setSuccessMessage(data.message || 'Password reset link sent to your email.');
      if (data.reset_token) {
        setResetToken(data.reset_token);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Failed to process password reset request. Please check the email and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface-lowest rounded-xl border border-outline-variant/60 ambient-card-shadow p-6 lg:p-8">
      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Reset Request Error</p>
            <p className="text-xs text-red-600 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {successMessage ? (
        <div className="space-y-6 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-on-surface">Reset Instructions Sent</h3>
            <p className="text-xs text-text-secondary mt-1">
              {successMessage}
            </p>
          </div>

          {resetToken && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-left">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-primary" /> Generated Reset Token (Demo):
                </span>
                <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-mono">
                  Valid 60m
                </span>
              </div>
              <p className="font-mono text-xs bg-white p-2 rounded border border-slate-200 break-all select-all text-slate-800">
                {resetToken}
              </p>
              <div className="mt-3">
                <Link
                  to={`/reset-password?token=${encodeURIComponent(resetToken)}`}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-container transition"
                >
                  Proceed to Reset Password &rarr;
                </Link>
              </div>
            </div>
          )}

          <div className="pt-2">
            <Link
              to="/login"
              className="text-xs text-primary font-bold hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" /> Return to Sign In
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <p className="text-xs text-text-secondary leading-relaxed">
            Enter the email associated with your account and we will generate a secure, time-bound reset link.
          </p>

          <div>
            <label htmlFor="forgot-email" className="block text-xs font-semibold text-on-surface uppercase tracking-wider mb-1.5">
              Work Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                required
                className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-lg border border-outline-variant/70 bg-background text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primary-container shadow-md transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Reset Link</span>
              </>
            )}
          </button>

          <div className="pt-4 border-t border-outline-variant/40 text-center">
            <Link
              to="/login"
              className="text-xs text-primary font-bold hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" /> Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPasswordForm;
