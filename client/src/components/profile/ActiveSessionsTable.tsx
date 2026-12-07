import React from 'react';
import { Laptop, Smartphone, Globe, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import { UserSession } from '../../types/auth';

interface ActiveSessionsTableProps {
  sessions: UserSession[];
}

export const ActiveSessionsTable: React.FC<ActiveSessionsTableProps> = ({ sessions }) => {
  const formatDate = (isoStr: string) => {
    try {
      return new Date(isoStr).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Active Authentication Sessions</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            RS256 asymmetric cryptographic tokens issued to your connected browsers and devices
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200 flex items-center space-x-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Stateless Token Revocation Active</span>
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700 uppercase text-xs font-semibold">
            <tr>
              <th className="py-3 px-4 rounded-l-xl">Device & Browser</th>
              <th className="py-3 px-4">IP Address</th>
              <th className="py-3 px-4">Location</th>
              <th className="py-3 px-4">Authenticated At</th>
              <th className="py-3 px-4">Expires In</th>
              <th className="py-3 px-4 rounded-r-xl text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sessions.map((session) => {
              const isMobile = session.device.toLowerCase().includes('iphone') || session.device.toLowerCase().includes('android');
              return (
                <tr key={session.sessionId} className="hover:bg-slate-50/80 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900 flex items-center space-x-2.5">
                    <div className="p-2 bg-slate-100 rounded-lg text-slate-600 flex-shrink-0">
                      {isMobile ? <Smartphone className="w-4 h-4" /> : <Laptop className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-sm font-semibold">{session.device}</div>
                      <div className="text-xs text-slate-400 font-mono truncate max-w-[180px]">
                        ID: {session.sessionId}
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-700">{session.ipAddress}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 flex items-center space-x-1 pt-5">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    <span>{session.location}</span>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-500">{formatDate(session.createdAt)}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-500">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(session.expiresAt)}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {session.isCurrent ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                        Current Device
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                        Active
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ActiveSessionsTable;
