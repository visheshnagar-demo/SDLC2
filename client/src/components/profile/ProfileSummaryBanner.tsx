import React from 'react';
import { User, ShieldCheck, CheckCircle2, Clock, Copy, Key } from 'lucide-react';
import { UserProfile } from '../../types/auth';

interface ProfileSummaryBannerProps {
  profile: UserProfile | null;
}

export const ProfileSummaryBanner: React.FC<ProfileSummaryBannerProps> = ({ profile }) => {
  const [copied, setCopied] = React.useState(false);

  const copyUserId = () => {
    if (profile?.id) {
      navigator.clipboard.writeText(profile.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getInitials = (name?: string, email?: string) => {
    if (name) {
      const parts = name.trim().split(' ');
      if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      return name.slice(0, 2).toUpperCase();
    }
    if (email) return email.slice(0, 2).toUpperCase();
    return 'ID';
  };

  return (
    <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 rounded-2xl p-6 text-white shadow-md border border-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center font-bold text-2xl text-white shadow-inner flex-shrink-0">
            {getInitials(profile?.fullName, profile?.email)}
          </div>
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                {profile?.fullName || 'Johnathan Doe'}
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                {profile?.status || 'ACTIVE'}
              </span>
            </div>
            <p className="text-slate-300 text-sm mt-0.5">{profile?.email || 'user@example.com'}</p>
            <div className="flex items-center space-x-2 mt-2">
              <span className="text-xs text-slate-400 font-mono bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700 inline-flex items-center">
                <Key className="w-3 h-3 mr-1 text-cyan-400" />
                UUID: {profile?.id || 'c39a3f2d-8b4e-4f10-901a-8e2b1f8021a4'}
              </span>
              <button
                onClick={copyUserId}
                className="text-xs text-slate-400 hover:text-white transition px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700"
                title="Copy User ID"
              >
                {copied ? 'Copied!' : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
          <div className="text-left">
            <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Security Level
            </div>
            <div className="flex items-center space-x-1.5 mt-1 text-cyan-400 font-semibold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>RS256 JWT & Argon2id</span>
            </div>
          </div>

          <div className="text-left sm:pl-4">
            <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              Assigned Role
            </div>
            <div className="inline-block mt-1 px-3 py-1 bg-blue-600/30 text-blue-300 border border-blue-500/40 rounded-lg text-xs font-bold uppercase tracking-wider">
              {profile?.role || 'CUSTOMER'}
            </div>
          </div>
        </div>
      </div>

      {/* KYC Progress Stepper Preview */}
      <div className="mt-6 pt-5 border-t border-slate-800/80">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>Identity Verification Status</span>
          <span className="text-cyan-400 font-semibold">Stage 1 of 3 Completed (Account Verified)</span>
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full w-1/3 rounded-full transition-all duration-500" />
        </div>
      </div>
    </div>
  );
};

export default ProfileSummaryBanner;
