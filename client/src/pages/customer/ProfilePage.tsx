import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import { UserProfile as UserProfileType, UserSession } from '../../types/auth';
import { ProfileSummaryBanner } from '../../components/profile/ProfileSummaryBanner';
import { PersonalInformationCard } from '../../components/profile/PersonalInformationCard';
import { ActiveSessionsTable } from '../../components/profile/ActiveSessionsTable';
import { VerificationJourneyStepper } from '../../components/profile/VerificationJourneyStepper';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfileData = async () => {
    try {
      setError(null);
      const [profData, sessData] = await Promise.all([
        userApi.getProfile(),
        userApi.getActiveSessions(),
      ]);

      setProfile(profData);
      setSessions(sessData);
    } catch (err: any) {
      console.error('Error fetching profile details:', err);
      setError('Unable to load latest profile from server. Displaying cached session state.');
      if (user) {
        setProfile({
          id: user.id,
          email: user.email,
          role: user.role,
          status: user.status || 'ACTIVE',
          fullName: user.fullName || 'Johnathan Doe',
          phoneNumber: user.phoneNumber || '+1 (555) 019-2834',
        });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [user]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchProfileData();
  };

  const handleProfileUpdated = (updated: UserProfileType) => {
    setProfile(updated);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 space-y-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-slate-600">Loading your secure identity profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
            <span>Customer Portal</span>
            <span>/</span>
            <span>Account</span>
            <span>/</span>
            <span className="text-blue-600">Profile Settings</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2.5">
            <UserCheck className="w-7 h-7 text-blue-600" />
            <span>Profile & Account Management</span>
          </h1>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center space-x-2 px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 transition shadow-sm self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
          <span>{refreshing ? 'Syncing...' : 'Sync Vault Data'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-sm flex items-start space-x-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Profile Summary Banner */}
      <ProfileSummaryBanner profile={profile} />

      {/* KYC Journey Stepper */}
      <VerificationJourneyStepper />

      {/* Personal Info Card */}
      <PersonalInformationCard profile={profile} onProfileUpdated={handleProfileUpdated} />

      {/* Active Sessions */}
      <ActiveSessionsTable sessions={sessions} />
    </div>
  );
};

export default ProfilePage;
