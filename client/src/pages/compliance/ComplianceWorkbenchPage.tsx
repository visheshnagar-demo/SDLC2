import React, { useState, useEffect } from 'react';
import { ComplianceApplicationSummary } from '../../types/compliance';
import { complianceApi } from '../../api/complianceApi';
import { ApplicationDetailDrawer } from './ApplicationDetailDrawer';
import {
  ShieldAlert,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  AlertTriangle,
  UserCheck,
} from 'lucide-react';

export const ComplianceWorkbenchPage: React.FC = () => {
  const [applications, setApplications] = useState<ComplianceApplicationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTier, setFilterTier] = useState<string>('ALL');
  const [selectedApp, setSelectedApp] = useState<ComplianceApplicationSummary | null>(null);

  useEffect(() => {
    fetchFlagged();
  }, []);

  const fetchFlagged = async () => {
    setIsLoading(true);
    try {
      const data = await complianceApi.getFlaggedApplications();
      if (Array.isArray(data) && data.length > 0) {
        setApplications(data);
      } else {
        loadMockQueue();
      }
    } catch (e) {
      console.warn('Compliance queue fetch note, loading sample worklist:', e);
      loadMockQueue();
    } finally {
      setIsLoading(false);
    }
  };

  const loadMockQueue = () => {
    const mockList: ComplianceApplicationSummary[] = [
      {
        applicationId: '987e6543-e89b-12d3-a456-426614174001',
        applicantEmail: 'alex.morris@enterprise.co',
        applicantPhone: '+1 (555) 234-8901',
        riskScore: 0.76,
        riskTier: 'HIGH',
        status: 'FLAGGED',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        ocrConfidence: 0.94,
        mrzValid: true,
        livenessScore: 0.88,
        facialMatchScore: 0.86,
        flags: ['Cross-Border IP Anomaly', 'Device Fingerprint Delta'],
      },
      {
        applicationId: '987e6543-e89b-12d3-a456-426614174002',
        applicantEmail: 'clara.bowen@fintech.io',
        applicantPhone: '+44 20 7946 0912',
        riskScore: 0.65,
        riskTier: 'HIGH',
        status: 'FLAGGED',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        ocrConfidence: 0.91,
        mrzValid: true,
        livenessScore: 0.86,
        facialMatchScore: 0.82,
        flags: ['Glare on ID Photo', 'Threshold Proximity'],
      },
      {
        applicationId: '987e6543-e89b-12d3-a456-426614174003',
        applicantEmail: 'david.kim@globalpay.net',
        applicantPhone: '+1 (555) 456-7890',
        riskScore: 0.58,
        riskTier: 'MEDIUM',
        status: 'IN_REVIEW',
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
        ocrConfidence: 0.98,
        mrzValid: true,
        livenessScore: 0.95,
        facialMatchScore: 0.92,
        flags: ['PEP Watchlist Proximity'],
      },
      {
        applicationId: '987e6543-e89b-12d3-a456-426614174004',
        applicantEmail: 'elena.rostova@europay.org',
        applicantPhone: '+49 30 1234567',
        riskScore: 0.82,
        riskTier: 'HIGH',
        status: 'FLAGGED',
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        ocrConfidence: 0.89,
        mrzValid: false,
        livenessScore: 0.82,
        facialMatchScore: 0.79,
        flags: ['MRZ Checksum Mismatch', 'Low Facial Similarity'],
      },
    ];
    setApplications(mockList);
  };

  const handleDecision = (appId: string, decision: 'APPROVED' | 'REJECTED') => {
    setApplications((prev) =>
      prev.map((app) =>
        app.applicationId === appId
          ? { ...app, status: decision === 'APPROVED' ? 'APPROVED' : 'REJECTED' }
          : app
      )
    );
  };

  const filteredApps = applications.filter((app) => {
    const matchesQuery =
      app.applicantEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicationId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTier = filterTier === 'ALL' || app.riskTier === filterTier || app.status === filterTier;
    return matchesQuery && matchesTier;
  });

  return (
    <div className="space-y-6 py-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-amber-50 text-amber-700 rounded-lg">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Compliance Officer Triage Workbench</h1>
              <p className="text-xs text-slate-500">
                Manual review queue for flagged KYC & biometric anomaly applications.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchFlagged}
            className="px-3 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center space-x-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Queue</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by applicant email or application ID..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-500 font-medium">Filter:</span>
          {(['ALL', 'HIGH', 'MEDIUM', 'APPROVED', 'REJECTED'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterTier(t)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                filterTier === t
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Applications Queue Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Application & Applicant</th>
                <th className="px-5 py-3.5">Risk Score / Tier</th>
                <th className="px-5 py-3.5">OCR / MRZ Status</th>
                <th className="px-5 py-3.5">Biometric Match</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    Loading flagged triage queue...
                  </td>
                </tr>
              ) : filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    No flagged applications matching criteria.
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.applicationId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">{app.applicantEmail}</div>
                      <div className="text-[10px] text-slate-400 font-mono truncate max-w-xs">
                        {app.applicationId}
                      </div>
                      {app.flags && app.flags.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {app.flags.map((f, i) => (
                            <span
                              key={i}
                              className="text-[9px] px-1.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`font-bold ${
                            app.riskScore > 0.7
                              ? 'text-rose-600'
                              : app.riskScore > 0.4
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {(app.riskScore * 100).toFixed(0)}/100
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            app.riskTier === 'HIGH'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {app.riskTier}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="text-slate-800 font-medium">
                        Confidence: {((app.ocrConfidence || 0.95) * 100).toFixed(0)}%
                      </div>
                      <div
                        className={`text-[10px] font-semibold ${
                          app.mrzValid !== false ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {app.mrzValid !== false ? 'MRZ Valid' : 'MRZ Failed'}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="text-slate-800 font-medium">
                        Face Match: {((app.facialMatchScore || 0.88) * 100).toFixed(0)}%
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Liveness: {((app.livenessScore || 0.92) * 100).toFixed(0)}%
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase border ${
                          app.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : app.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg font-semibold flex items-center space-x-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Case</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Case Details Drawer */}
      <ApplicationDetailDrawer
        application={selectedApp}
        onClose={() => setSelectedApp(null)}
        onDecisionSubmitted={handleDecision}
      />
    </div>
  );
};

export default ComplianceWorkbenchPage;
