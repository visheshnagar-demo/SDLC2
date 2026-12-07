import React from 'react';
import { NavLink } from 'react-router-dom';
import { UserCheck, ShieldCheck, FileCheck, Sliders, Code2, ClipboardCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const role = user?.role || 'CUSTOMER';

  const navItems = [
    {
      to: '/profile',
      label: 'My Profile & Account',
      icon: UserCheck,
      roles: ['CUSTOMER', 'COMPLIANCE_OFFICER', 'ADMIN'],
    },
    {
      to: '/verify',
      label: 'Verification Wizard',
      icon: ShieldCheck,
      roles: ['CUSTOMER', 'COMPLIANCE_OFFICER', 'ADMIN'],
    },
    {
      to: '/status',
      label: 'Application Status',
      icon: FileCheck,
      roles: ['CUSTOMER', 'COMPLIANCE_OFFICER', 'ADMIN'],
    },
    {
      to: '/compliance',
      label: 'Compliance Workbench',
      icon: ClipboardCheck,
      roles: ['COMPLIANCE_OFFICER', 'ADMIN'],
    },
    {
      to: '/admin',
      label: 'Audit Trail & Config',
      icon: Sliders,
      roles: ['ADMIN'],
    },
    {
      to: '/partner',
      label: 'Developer API Console',
      icon: Code2,
      roles: ['ADMIN', 'CUSTOMER'],
    },
  ];

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between">
      <div className="space-y-1">
        <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Portal Navigation
        </div>
        {filteredItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-900 font-bold border-l-4 border-blue-900 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500">
        <div className="font-bold text-slate-800 mb-1 flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          <span>VeriTrust Enclave v1.0</span>
        </div>
        <div>AES-256-GCM & Argon2id Protocol Active</div>
      </div>
    </aside>
  );
};

export default Sidebar;
