import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import PasswordStrengthMeter, { calculateStrength } from './PasswordStrengthMeter';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, AlertCircle, ArrowLeft } from 'lucide-react';

const RegisterForm = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [localError, setLocalError] = useState(null);

  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setLocalError('All fields are required.');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    const { score } = calculateStrength(password);
    if (score < 2) {
      setLocalError('Password is too weak. Please include at least 8 characters with numbers and symbols.');
      return;
    }

    if (!acceptTerms) {
      setLocalError('You must accept the terms of service and privacy policy.');
      return;
    }

    const result = await register(email.trim(), password, fullName.trim());
    if (result.success) {
      navigate('/profile');
    } else {
      setLocalError(result.error);
    }
  };

  return (
    <div className="bg-surface-lowest rounded-xl border border-outline-variant/60 ambient-card-shadow p-6 lg:p-8">
      {localError && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Registration Issue</p>
            <p className="text-xs text-red-600 mt-0.5">{localError}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Full Name */}
        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold text-on-surface uppercase tracking-wider mb-1">
            Full Legal Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="reg-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Jane Doe"
              required
              className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-outline-variant/70 bg-background text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
          </div>
        </div>

        {/* Work Email */}
        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold text-on-surface uppercase tracking-wider mb-1">
            Work Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane.doe@fintech.example"
              required
              className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-outline-variant/70 bg-background text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="reg-password" className="block text-xs font-semibold text-on-surface uppercase tracking-wider mb-1">
            Create Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create strong password"
              required
              className="w-full pl-9 pr-10 py-2 text-sm rounded-lg border border-outline-variant/70 bg-background text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-on-surface"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <PasswordStrengthMeter password={password} />
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="reg-confirm" className="block text-xs font-semibold text-on-surface uppercase tracking-wider mb-1">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              required
              className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-outline-variant/70 bg-background text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
            />
          </div>
        </div>

        {/* Terms Checkbox */}
        <div className="pt-2 flex items-start">
          <input
            id="terms"
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            className="w-4 h-4 text-primary rounded border-outline-variant mt-0.5 focus:ring-primary/20"
          />
          <label htmlFor="terms" className="ml-2 block text-xs text-text-secondary select-none cursor-pointer leading-relaxed">
            I agree to the <span className="text-primary font-medium underline">Terms of Platform Use</span> and acknowledge the <span className="text-primary font-medium underline">Privacy & Biometric Notice</span>.
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-4 flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primary-container shadow-md transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
            </>
          )}
        </button>
      </form>

      {/* Return to login */}
      <div className="mt-6 pt-6 border-t border-outline-variant/40 text-center">
        <p className="text-xs text-text-secondary">
          Already registered?{' '}
          <Link to="/login" className="text-primary font-bold hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;
