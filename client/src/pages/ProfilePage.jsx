import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserProfile from '../components/UserProfile';
import { Loader2 } from 'lucide-react';

const ProfilePage = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-6 bg-slate-50">
        <Loader2 className="w-8 h-8 text-blue-900 animate-spin mb-3" />
        <p className="text-sm text-slate-500 font-medium">Loading VeriTrust Profile...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: { pathname: '/profile' } }} />;
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <UserProfile />
    </div>
  );
};

export default ProfilePage;
