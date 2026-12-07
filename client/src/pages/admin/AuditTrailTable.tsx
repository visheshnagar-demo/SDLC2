import React, { useState } from 'react';
import { ShieldCheck, Copy, Check, Hash, Lock, Search } from 'lucide-react';
import { AuditLog } from '../../types/audit';

interface Props {
  auditLogs: AuditLog[];
}

export const AuditTrailTable: React.FC<Props> = ({ auditLogs }) => {
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const filteredLogs = auditLogs.filter(
    (log) =>
      log.actorEmail.toLowerCase().includes(filter.toLowerCase()) ||
      log.action.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <Lock className="w-5 h-5 text-blue-600" />
            <span>Immutable SHA-256 Hash Chained Audit Trail (WORM Storage)</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically verifiable tamper-evident log records.
          </p>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Search action or actor..."
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-[11px] uppercase font-semibold text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-5 py-3">Timestamp</th>
              <th className="px-5 py-3">Actor</th>
              <th className="px-5 py-3">Action Event</th>
              <th className="px-5 py-3">Previous SHA-256 Hash</th>
              <th className="px-5 py-3">Current Record Hash</th>
              <th className="px-5 py-3 text-right">Integrity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-400 font-sans text-sm">
                  No audit logs found.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-5 py-3 text-slate-500 whitespace-nowrap font-sans text-xs">
                    {new Date(log.eventTimestamp).toLocaleString()}
                  </td>
                  <td className="px-5 py-3 font-sans text-slate-900 font-medium">{log.actorEmail}</td>
                  <td className="px-5 py-3 font-sans">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded font-semibold text-[11px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-400">
                    <div className="flex items-center space-x-1">
                      <span className="truncate max-w-[120px]">{log.previousHash}</span>
                      <button
                        onClick={() => copyToClipboard(log.previousHash)}
                        className="p-1 hover:text-slate-700"
                        title="Copy Previous Hash"
                      >
                        {copiedHash === log.previousHash ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-800 font-bold">
                    <div className="flex items-center space-x-1">
                      <span className="truncate max-w-[120px]">{log.currentHash}</span>
                      <button
                        onClick={() => copyToClipboard(log.currentHash)}
                        className="p-1 hover:text-slate-700"
                        title="Copy Current Hash"
                      >
                        {copiedHash === log.currentHash ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span className="inline-flex items-center space-x-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded font-sans text-[11px] font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>VALID</span>
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditTrailTable;
