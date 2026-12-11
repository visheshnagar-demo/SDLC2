import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Shield,
  User,
  LogOut,
  FileText,
  Camera,
  CheckSquare,
  History,
  Bell,
  Search,
  KeyRound
} from 'lucide-react';

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Security & Profile', path: '/profile', icon: User, exact: true },
    { name: 'Document Verification', path: '/documents', icon: FileText, badge: 'Phase 2' },
    { name: 'Biometric Check', path: '/biometrics', icon: Camera, badge: 'Phase 3' },
    { name: 'Compliance Review', path: '/compliance', icon: CheckSquare, badge: 'Phase 4' },
    { name: 'Audit Trail', path: '/audit', icon: History, badge: 'Phase 5' },
  ];

  return (
    <div className="min-h-screen bg-background text-on-background flex antialiased">
      {/* 260px Fixed Sidebar */}
      <aside className="w-[260px] fixed inset-y-0 left-0 bg-primary text-on-primary flex flex-col z-30 select-none shadow-xl border-r border-primary-container">
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center gap-3 border-b border-primary-container/60">
          <div className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center border border-white/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-white block">VeriID</span>
            <span className="text-[10px] text-slate-300 uppercase tracking-widest font-semibold block">Platform</span>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 mx-3 my-4 rounded-xl bg-primary-container/40 border border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 flex items-center justify-center font-bold text-sm">
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.full_name || 'Customer'}</p>
              <p className="text-xs text-slate-300 truncate">{user?.email || 'user@example.com'}</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-[11px] text-emerald-300 font-medium tracking-wide">
              {user?.role || 'CUSTOMER'} &bull; Active
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto">
          <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Main Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-white text-primary font-bold shadow-sm'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-slate-300 font-normal">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-primary-container/60 space-y-2">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-red-500/20 transition-colors"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 ml-[260px] flex flex-col min-h-screen">
        {/* Top Navbar */}
        <header className="h-16 bg-surface-lowest border-b border-outline-variant/40 px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4 flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search verifications, audit records, or logs..."
                className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border border-outline-variant/60 bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 rounded-lg text-text-secondary hover:text-on-surface hover:bg-background relative">
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 absolute top-1.5 right-1.5 ring-2 ring-white" />
            </button>
            <div className="h-6 w-px bg-outline-variant/50" />
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold text-on-surface">{user?.full_name || 'Customer'}</p>
                <p className="text-[10px] text-text-secondary">{user?.email}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs shadow-sm">
                {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-8 max-w-7xl w-full mx-auto space-y-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
