import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Mail, Lock, Shield, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginForm = ({ onSuccess }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: location.state?.registeredEmail || 'test@example.com',
    password: 'testpassword',
    rememberMe: true,
  });

  const [validationError, setValidationError] = useState('');
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setValidationError('');
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    setServerError('');

    if (!formData.email.trim()) {
      setValidationError('Email is required.');
      return;
    }

    if (!formData.password) {
      setValidationError('Password is required.');
      return;
    }

    setIsSubmitting(true);

    try {
      await login(formData.email.trim(), formData.password);
      if (onSuccess) {
        onSuccess();
      } else {
        const from = location.state?.from?.pathname || '/profile';
        navigate(from, { replace: true });
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        err.message ||
        'Authentication failed. Please check your credentials.';
      setServerError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow-lg border border-slate-200 p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome Back</h2>
        <p className="text-sm text-slate-500 mt-1">
          Authenticate to access your VeriTrust verification portal.
        </p>
      </div>

      {/* Security Banner */}
      <div className="mb-6 bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-center gap-3 text-xs text-slate-600">
        <Shield className="w-5 h-5 text-blue-800 flex-shrink-0" />
        <div>
          <span className="font-semibold text-slate-800">RS256 Asymmetric JWT Session</span>
          <p className="text-slate-500">Stateless cryptographically signed tokens with instant validation.</p>
        </div>
      </div>

      {/* Errors / Feedback */}
      {validationError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start gap-2" role="alert">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {serverError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start gap-2" role="alert">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1" htmlFor="email">
            Email Address *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="user@example.com"
              className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-800 focus:border-blue-800 outline-none transition"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider" htmlFor="password">
              Password *
            </label>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-800 focus:border-blue-800 outline-none transition"
            />
          </div>
        </div>

        {/* Remember Me */}
        <div className="flex items-center justify-between text-xs pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600">
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              className="w-4 h-4 text-blue-800 border-slate-300 rounded focus:ring-blue-800"
            />
            <span>Remember this device</span>
          </label>
          <span className="text-slate-400 cursor-not-allowed">Forgot password?</span>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-blue-900 to-sky-800 hover:from-blue-950 hover:to-sky-900 text-white font-semibold rounded-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-800 focus:ring-offset-2 transition disabled:opacity-60 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            'Authenticating...'
          ) : (
            <>
              <span>Sign In & Authenticate</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Demo Credentials hint */}
      <div className="mt-4 p-3 bg-blue-50/60 border border-blue-100 rounded-lg text-xs text-blue-900">
        <span className="font-semibold block mb-0.5">Pre-filled Demo Credentials:</span>
        <code className="text-[11px] font-mono text-blue-800">test@example.com / testpassword</code>
      </div>

      <div className="mt-6 text-center text-xs text-slate-500 border-t border-slate-100 pt-4">
        Need an identity verification account?{' '}
        <Link to="/register" className="font-semibold text-blue-800 hover:text-blue-950 hover:underline">
          Create Account
        </Link>
      </div>
    </div>
  );
};

export default LoginForm;
