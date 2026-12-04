import React, { useState } from 'react';
import { AuditTrailTable } from './AuditTrailTable';
import { SystemConfigPanel } from './SystemConfigPanel';
import {
  ShieldCheck,
  History,
  Sliders,
  Activity,
  Users,
  CheckCircle2,
  AlertTriangle,
  Lock,
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'audit' | 'thresholds'>('audit');

  const stats = [
    { label: 'Total Verifications', val: '14,892', change: '+12% this week', icon: Users, color: 'text-blue-600 bg-blue-50' },
    { label: 'Automated Pass Rate', val: '88.4%', change: 'P95 latency 1.4s', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Compliance Flagged', val: '11.6%', change: 'Manual review required', icon: AlertTriangle, color: 'text-amber-600 bg-amber-50' },
    { label: 'Audit Chain Status', val: '100% Valid', change: 'SHA-256 Chained', icon: Lock, color: 'text-indigo-600 bg-indigo-50' },
  ];

  return (
    <div className="space-y-6 py-4">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Admin Portal & Cryptographic Security</h1>
              <p className="text-xs text-slate-500">
                WORM-compliant immutable audit trail with SHA-256 hash chaining and risk calibrator.
              </p>
            </div>
          </div>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center space-x-1.5 ${
              activeTab === 'audit'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Audit Trail Table</span>
          </button>
          <button
            onClick={() => setActiveTab('thresholds')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center space-x-1.5 ${
              activeTab === 'thresholds'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>System Thresholds</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500">{s.label}</span>
                <div className={`p-2 rounded-lg ${s.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-900">{s.val}</div>
              <span className="text-[11px] text-slate-400 mt-0.5 block">{s.change}</span>
            </div>
          );
        })}
      </div>

      {/* Main Content Pane */}
      {activeTab === 'audit' ? <AuditTrailTable /> : <SystemConfigPanel />}
    </div>
  );
};

export default AdminDashboardPage;
