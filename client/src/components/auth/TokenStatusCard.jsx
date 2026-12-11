import React from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Shield, Clock, RefreshCw, Lock, CheckCircle2 } from 'lucide-react';

const TokenStatusCard = ({ token, onRefresh }) => {
  return (
    <div className="bg-surface-lowest rounded-xl border border-outline-variant/60 ambient-card-shadow p-6">
      <div className="flex items-center justify-between pb-4 border-b border-outline-variant/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-on-surface">Active JWT Session Token</h3>
            <p className="text-xs text-text-secondary">Stateless cryptographically signed Bearer authentication</p>
          </div>
        </div>
        <button
          onClick={onRefresh}
          className="p-1.5 rounded-lg border border-outline-variant/60 hover:bg-background text-text-secondary hover:text-on-surface transition"
          title="Refresh Profile State"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-6 space-y-4">
        {/* Token status banner */}
        <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-emerald-900">Session Status: Active & Valid</p>
              <p className="text-[11px] text-emerald-700">Signed with server-side HMAC-SHA256 private secret</p>
            </div>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white text-emerald-800 font-semibold border border-emerald-200">
            TTL: 3600s
          </span>
        </div>

        {/* Technical specs grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-background border border-outline-variant/40">
            <span className="text-text-secondary block text-[11px] font-medium flex items-center gap-1.5 mb-1">
              <Shield className="w-3.5 h-3.5 text-primary" /> Signature Algorithm
            </span>
            <span className="font-semibold text-on-surface font-mono">HS256 (JJWT 0.12)</span>
          </div>

          <div className="p-3 rounded-lg bg-background border border-outline-variant/40">
            <span className="text-text-secondary block text-[11px] font-medium flex items-center gap-1.5 mb-1">
              <Lock className="w-3.5 h-3.5 text-primary" /> Password Hash Engine
            </span>
            <span className="font-semibold text-on-surface font-mono">BCrypt (Work factor 12)</span>
          </div>
        </div>

        {/* Token payload preview */}
        <div>
          <label className="block text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-1">
            Bearer Token Stream
          </label>
          <div className="p-2.5 rounded-lg bg-slate-900 text-slate-200 font-mono text-[11px] break-all max-h-20 overflow-y-auto select-all">
            {token ? `Bearer ${token}` : 'No active token'}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 flex flex-wrap gap-2">
          <Link
            to="/forgot-password"
            className="flex-1 text-center py-2 px-3 rounded-lg border border-primary text-primary hover:bg-primary/5 text-xs font-semibold transition"
          >
            Initiate Password Reset
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TokenStatusCard;
