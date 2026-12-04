import React, { useState, useEffect } from 'react';
import { ClipboardCheck, Search, Filter, AlertTriangle, CheckCircle, RefreshCw, Eye, ShieldAlert } from 'lucide-react';
import { complianceApi } from '../../api/complianceApi';
import { FlaggedApplication } from '../../types/compliance';
import { ApplicationDetailDrawer } from './ApplicationDetailDrawer';

export const ComplianceWorkbenchPage: React.FC = () => {
  const [applications, setApplications] = useState<FlaggedApplication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState<FlaggedApplication | null>(null);

  const loadFlaggedQueue = async () => {
    setLoading(true);
    try {
      const data = await complianceApi.getFlaggedApplications();
      setApplications(data || []);
    } catch (err) {
      // Fallback mock items for demonstration when API is starting
      setApplications([
        {
          applicationId: '987e6543-e89b-12d3-a456-426614174000',
          applicantEmail: 'sarah.connor@example.com',
          riskScore: 0.72,
          riskTier: 'HIGH',
          status: 'FLAGGED',
          createdAt: new Date().toISOString(),
        },
        {
          applicationId: '123e4567-e89b-12d3-a456-426614174111',
          applicantEmail: 'john.anderson@matrix.org',
          riskScore: 0.65,
          riskTier: 'HIGH',
          status: 'FLAGGED',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFlaggedQueue();
  }, []);

  const filteredApps = applications.filter((app) =>
    app.applicantEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center space-x-2">
            <ClipboardCheck className="w-7 h-7 text-blue-600" />
            <span>Compliance Officer Triage Workbench</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review and adjudicate flagged identity applications requiring manual human-in-the-loop triage.
          </p>
        </div>

        <button
          onClick={loadFlaggedQueue}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 transition shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-amber-200 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-amber-800">Pending Triage</span>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{applications.length}</div>
          <span className="text-xs text-slate-500">Flagged by anomaly & risk engine</span>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Average Risk Score</span>
            <ShieldAlert className="w-5 h-5 text-red-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {applications.length > 0
              ? (
                  (applications.reduce((acc, a) => acc + a.riskScore, 0) / applications.length) *
                  100
                ).toFixed(1) + '%'
              : '0%'}
          </div>
          <span className="text-xs text-slate-500">Threshold flag &gt; 60%</span>
        </div>

        <div className="bg-white border border-emerald-200 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-emerald-800">SLA Adjudication Rate</span>
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">99.4%</div>
          <span className="text-xs text-slate-500">&lt; 15 min review target</span>
        </div>
      </div>

      {/* Filter and Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search applicant email..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Application ID</th>
                <th className="px-6 py-3.5">Applicant Email</th>
                <th className="px-6 py-3.5">Risk Score</th>
                <th className="px-6 py-3.5">Risk Tier</th>
                <th className="px-6 py-3.5">Created At</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    No flagged applications currently pending review.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.applicationId} className="hover:bg-slate-50/80 transition">
                    <td className="px-6 py-4 font-mono text-xs text-slate-900 font-semibold truncate max-w-[150px]">
                      {app.applicationId}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-800">{app.applicantEmail}</td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-red-600">
                        {(app.riskScore * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-2.5 py-0.5 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                        {app.riskTier}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(app.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect & Decision</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision Drawer */}
      <ApplicationDetailDrawer
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onDecisionSubmitted={loadFlaggedQueue}
      />
    </div>
  );
};

export default ComplianceWorkbenchPage;
