import React from 'react';
import { User, Mail, ShieldCheck, Calendar, Hash, BadgeCheck } from 'lucide-react';

const AccountInfoCard = ({ user }) => {
  const formatDate = (dateString) => {
    if (!dateString) return 'Just now';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="bg-surface-lowest rounded-xl border border-outline-variant/60 ambient-card-shadow p-6">
      <div className="flex items-center justify-between pb-4 border-b border-outline-variant/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-on-surface">Customer Identity Profile</h3>
            <p className="text-xs text-text-secondary">Verified personal and authentication details</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <BadgeCheck className="w-3.5 h-3.5" />
          {user?.is_active ? 'Account Active' : 'Pending Verification'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <div className="p-3.5 rounded-lg bg-background border border-outline-variant/40">
          <div className="flex items-center gap-2 text-text-secondary text-xs font-medium mb-1">
            <User className="w-3.5 h-3.5 text-primary" /> Full Name
          </div>
          <p className="text-sm font-semibold text-on-surface">{user?.full_name || 'Not provided'}</p>
        </div>

        <div className="p-3.5 rounded-lg bg-background border border-outline-variant/40">
          <div className="flex items-center gap-2 text-text-secondary text-xs font-medium mb-1">
            <Mail className="w-3.5 h-3.5 text-primary" /> Verified Email
          </div>
          <p className="text-sm font-semibold text-on-surface truncate">{user?.email || 'N/A'}</p>
        </div>

        <div className="p-3.5 rounded-lg bg-background border border-outline-variant/40">
          <div className="flex items-center gap-2 text-text-secondary text-xs font-medium mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Assigned Security Role
          </div>
          <span className="inline-block px-2 py-0.5 rounded text-xs font-mono font-semibold bg-primary/10 text-primary">
            {user?.role || 'CUSTOMER'}
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-background border border-outline-variant/40">
          <div className="flex items-center gap-2 text-text-secondary text-xs font-medium mb-1">
            <Calendar className="w-3.5 h-3.5 text-primary" /> Member Since
          </div>
          <p className="text-xs font-medium text-on-surface">{formatDate(user?.created_at)}</p>
        </div>

        <div className="p-3.5 rounded-lg bg-background border border-outline-variant/40 md:col-span-2">
          <div className="flex items-center gap-2 text-text-secondary text-xs font-medium mb-1">
            <Hash className="w-3.5 h-3.5 text-primary" /> Internal UUID Identity
          </div>
          <p className="text-xs font-mono text-slate-600 bg-white px-2 py-1 rounded border border-outline-variant/30 select-all truncate">
            {user?.id || 'c0a80101-8c0e-41f2-95e2-123456789abc'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AccountInfoCard;
