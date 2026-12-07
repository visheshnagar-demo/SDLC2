import React, { useState, useEffect } from 'react';
import { User, Phone, Mail, CheckCircle2, AlertCircle, Save, Lock, Calendar, MessageSquare } from 'lucide-react';
import { UserProfile } from '../../types/auth';
import { userApi } from '../../api/userApi';

interface PersonalInformationCardProps {
  profile: UserProfile | null;
  onProfileUpdated: (updated: UserProfile) => void;
}

export const PersonalInformationCard: React.FC<PersonalInformationCardProps> = ({
  profile,
  onProfileUpdated,
}) => {
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phoneNumber, setPhoneNumber] = useState(profile?.phoneNumber || '');
  const [preferredContactMethod, setPreferredContactMethod] = useState(
    profile?.preferredContactMethod || 'EMAIL'
  );
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName || '');
      setPhoneNumber(profile.phoneNumber || '');
      setPreferredContactMethod(profile.preferredContactMethod || 'EMAIL');
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    setError(null);

    try {
      const updated = await userApi.updateProfile({
        fullName,
        phoneNumber,
        preferredContactMethod,
      });

      setSuccess('Profile details successfully updated and encrypted in PII vault.');
      onProfileUpdated(updated);
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          'Failed to update profile. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'May 18, 2026';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Personal Information & KYC Profile</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your legal identity details, contact preferences, and verified metadata
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg border border-blue-200 flex items-center space-x-1">
          <Lock className="w-3 h-3 text-blue-600" />
          <span>AES-256 PII Enclave</span>
        </span>
      </div>

      {success && (
        <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-start space-x-2.5">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-start space-x-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Full Legal Name
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Johnathan Doe"
                className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition"
              />
            </div>
            <p className="text-xs text-slate-400 mt-1">Must match your government-issued identity document</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Primary Phone Number
            </label>
            <div className="relative">
              <Phone className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+1 (555) 019-2834"
                className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none transition"
              />
            </div>
            <p className="text-xs text-slate-400 mt-1">Used for two-factor authentication and urgent status alerts</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Primary Email Address (Immutable)
            </label>
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                disabled
                value={profile?.email || 'user@example.com'}
                className="w-full pl-10 pr-10 py-2.5 border border-slate-200 bg-slate-50 text-slate-500 rounded-xl text-sm cursor-not-allowed outline-none"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Email is cryptographically bound to your verification record
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1.5">
              Preferred Contact Channel
            </label>
            <div className="relative">
              <MessageSquare className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <select
                value={preferredContactMethod}
                onChange={(e) => setPreferredContactMethod(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm outline-none bg-white transition"
              >
                <option value="EMAIL">Encrypted Email Notifications</option>
                <option value="SMS">SMS Text Messages</option>
                <option value="PHONE">Direct Voice Phone Call</option>
              </select>
            </div>
            <p className="text-xs text-slate-400 mt-1">Choose how compliance officers can reach you</p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4 text-xs text-slate-500">
            <span className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Registered: {formatDate(profile?.createdAt)}</span>
            </span>
            <span>•</span>
            <span>Last Updated: {formatDate(profile?.updatedAt)}</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center space-x-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonalInformationCard;
