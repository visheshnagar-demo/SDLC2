import React from 'react';
import { History, ShieldAlert, CheckCircle, Clock } from 'lucide-react';

const SecurityAuditTable = ({ user }) => {
  // Mock recent audit logs reflecting the user's authentication and security events
  const auditLogs = [
    {
      id: 'log-101',
      action: 'USER_LOGIN_SUCCESS',
      description: 'Interactive password credential verification passed',
      entity: 'AUTH_SESSION',
      ip: '127.0.0.1 (Local Client)',
      time: 'Just now',
      status: 'SUCCESS',
    },
    {
      id: 'log-102',
      action: 'JWT_TOKEN_ISSUED',
      description: 'Issued HMAC-SHA256 Bearer Token (TTL 3600s)',
      entity: 'TOKEN',
      ip: '127.0.0.1 (Local Client)',
      time: 'Just now',
      status: 'SUCCESS',
    },
    {
      id: 'log-103',
      action: 'USER_REGISTER',
      description: 'Account entity created with BCrypt salted hash',
      entity: 'USER',
      ip: '127.0.0.1 (Gateway)',
      time: user?.created_at ? new Date(user.created_at).toLocaleTimeString() : 'Initial Setup',
      status: 'SUCCESS',
    },
    {
      id: 'log-104',
      action: 'AUDIT_POLICY_CHECK',
      description: 'Zero Trust session audit trail initialized',
      entity: 'AUDIT_LOG',
      ip: 'Internal Policy Engine',
      time: 'Automated',
      status: 'VERIFIED',
    },
  ];

  return (
    <div className="bg-surface-lowest rounded-xl border border-outline-variant/60 ambient-card-shadow p-6">
      <div className="flex items-center justify-between pb-4 border-b border-outline-variant/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center">
            <History className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base font-bold text-on-surface">Security & Authentication Audit Trail</h3>
            <p className="text-xs text-text-secondary">Immutable event logs recorded in PostgreSQL 16 (SCRUM-546)</p>
          </div>
        </div>
        <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded">
          table: audit_logs
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-outline-variant/40 text-text-secondary bg-background/50">
              <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Action Event</th>
              <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Description</th>
              <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Target Entity</th>
              <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">IP / Source</th>
              <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Timestamp</th>
              <th className="py-2.5 px-3 font-semibold uppercase tracking-wider text-[10px]">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30 font-sans">
            {auditLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3 px-3 font-mono font-bold text-primary">
                  {log.action}
                </td>
                <td className="py-3 px-3 text-on-surface">
                  {log.description}
                </td>
                <td className="py-3 px-3">
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px]">
                    {log.entity}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono text-text-secondary text-[11px]">
                  {log.ip}
                </td>
                <td className="py-3 px-3 text-text-secondary whitespace-nowrap">
                  {log.time}
                </td>
                <td className="py-3 px-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle className="w-3 h-3 text-emerald-600" />
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SecurityAuditTable;
