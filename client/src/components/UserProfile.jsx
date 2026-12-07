import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  KeyRound,
  CheckCircle2,
  Clock,
  FileText,
  Camera,
  Save,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const UserProfile = () => {
  const { user, updateProfile, refreshUser } = useAuth();

  const [formData, setFormData] = useState({
    phoneNumber: '',
    fullName: '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        phoneNumber: user.phone_number || user.phoneNumber || '',
        fullName: user.fullName || user.name || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      await updateProfile({
        phoneNumber: formData.phoneNumber.trim(),
        phone_number: formData.phoneNumber.trim(),
        fullName: formData.fullName.trim() || undefined,
      });
      setSuccessMessage('Profile information updated successfully.');
      setIsEditing(false);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.detail ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        err.message ||
        'Failed to update profile. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRefresh = async () => {
    try {
      await refreshUser();
      setSuccessMessage('Profile refreshed.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      setErrorMessage('Could not refresh profile details.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Messages */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm flex items-center justify-between" role="status">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center justify-between" role="alert">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage('')} className="text-red-700 hover:text-red-900 text-xs font-semibold">
            Dismiss
          </button>
        </div>
      )}

      {/* Profile Summary Banner */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" data-testid="profile-summary-banner">
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-sky-900 p-6 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center text-white font-bold text-2xl backdrop-blur-sm">
                {(user?.email?.[0] || 'U').toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2">
                  <span>{user?.fullName || user?.name || user?.email?.split('@')[0] || 'Customer User'}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                    {user?.status || 'ACTIVE'}
                  </span>
                </h1>
                <p className="text-blue-200 text-sm flex items-center gap-2 mt-0.5">
                  <Mail className="w-4 h-4" />
                  <span>{user?.email || 'N/A'}</span>
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-blue-200/80 mt-2">
                  <span className="font-mono">UUID: {user?.id || '—'}</span>
                  <span>•</span>
                  <span>Role: {user?.role || 'CUSTOMER'}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleRefresh}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-medium border border-white/20 transition backdrop-blur-sm"
              title="Refresh Profile"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Verification Journey Stepper */}
        <div className="p-6 bg-slate-50/70 border-t border-slate-100" data-testid="verification-journey-stepper">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
            Identity Verification Journey Progress
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Step 1 */}
            <div className="flex items-start gap-3 bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">1. Account Creation</div>
                <div className="text-[11px] text-emerald-700 font-medium">Completed & Verified</div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex items-start gap-3 bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs opacity-90">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                <FileText className="w-4 h-4 text-blue-700" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">2. Document Ingestion & OCR</div>
                <div className="text-[11px] text-blue-700 font-medium">Ready to start (SCRUM-537)</div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-start gap-3 bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs opacity-75">
              <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-xs flex-shrink-0">
                <Camera className="w-4 h-4 text-slate-400" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-700">3. Biometric Verification</div>
                <div className="text-[11px] text-slate-500">Upcoming (SCRUM-538)</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Information Form */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6" data-testid="personal-information-card">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
              <p className="text-xs text-slate-500">Manage your contact details and account settings</p>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition"
              >
                Edit Details
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email (Read Only) */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Email Address (Primary Identifier)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 cursor-not-allowed"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Account email is immutable once registered for compliance and KYC integrity.
              </p>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1" htmlFor="phoneNumber">
                Phone / Mobile Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  disabled={!isEditing}
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg text-sm outline-none transition ${
                    isEditing
                      ? 'border-blue-800 ring-1 ring-blue-800 bg-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                />
              </div>
            </div>

            {/* Account Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-500 block mb-0.5">Account Created At</span>
                <span className="font-medium text-slate-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {user?.created_at || user?.createdAt ? new Date(user.created_at || user.createdAt).toLocaleString() : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">Last Profile Update</span>
                <span className="font-medium text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {user?.updated_at || user?.updatedAt ? new Date(user.updated_at || user.updatedAt).toLocaleString() : 'N/A'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      phoneNumber: user?.phone_number || user?.phoneNumber || '',
                      fullName: user?.fullName || user?.name || '',
                    });
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-900 hover:bg-blue-950 text-white rounded-lg text-xs font-semibold shadow-sm transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Security & Active Session Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6" data-testid="active-sessions-table">
            <h2 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-blue-800" />
              <span>Active JWT Session</span>
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Cryptographically verified authentication token
            </p>

            <div className="space-y-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="text-slate-500 mb-1">Session Type</div>
                <div className="font-semibold text-slate-800">RS256 Bearer Token</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="text-slate-500 mb-1">Algorithm / Security</div>
                <div className="font-semibold text-slate-800">Argon2id + Spring Security 6</div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="text-slate-500 mb-1">Token Scope</div>
                <div className="font-semibold text-slate-800">CUSTOMER / IDENTITY_VERIFICATION</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
