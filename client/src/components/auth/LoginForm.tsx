import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';

interface LoginFormProps {
  onSuccess?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('testpassword');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await authApi.login({ email, password });
      if (data.token) {
        const userObj = data.user || {
          id: data.userId || 'user-' + Date.now(),
          email: data.email || email,
          role:
            data.role ||
            (email.includes('admin')
              ? 'ADMIN'
              : email.includes('officer')
              ? 'COMPLIANCE_OFFICER'
              : 'CUSTOMER'),
          status: 'ACTIVE',
        };
        login(data.token, userObj);

        if (onSuccess) {
          onSuccess();
        } else if (userObj.role === 'ADMIN') {
          navigate('/admin');
        } else if (userObj.role === 'COMPLIANCE_OFFICER') {
          navigate('/compliance');
        } else {
          navigate('/profile');
        }
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          'Authentication failed. Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fillQuickAccount = (quickEmail: string) => {
    setEmail(quickEmail);
    setPassword('testpassword');
  };

  return (
    <div className="w-full">
      {error && (
        <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start space-x-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
            Registered Email Address
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@example.com"
              className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-semibold text-slate-700 uppercase">
              Account Password
            </label>
            <span className="text-xs text-blue-600 hover:underline cursor-pointer">
              Forgot password?
            </span>
          </div>
          <div className="relative">
            <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-600">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
            <span>Remember RS256 session token</span>
          </label>
          <span className="text-slate-400 flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>256-Bit Encrypted</span>
          </span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-gradient-to-r from-blue-900 via-blue-800 to-sky-700 hover:from-blue-950 hover:to-sky-800 text-white font-medium rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-50"
        >
          <span>{loading ? 'Verifying Credentials...' : 'Sign In & Authenticate'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-200">
        <p className="text-xs font-semibold text-slate-500 uppercase mb-2 text-center">
          Quick Demo Credentials
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => fillQuickAccount('test@example.com')}
            className="px-2 py-2 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium text-center truncate transition"
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => fillQuickAccount('officer@example.com')}
            className="px-2 py-2 text-xs bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg font-medium text-center truncate transition"
          >
            Officer
          </button>
          <button
            type="button"
            onClick={() => fillQuickAccount('admin@example.com')}
            className="px-2 py-2 text-xs bg-purple-50 hover:bg-purple-100 text-purple-800 rounded-lg font-medium text-center truncate transition"
          >
            Admin
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
