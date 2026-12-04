import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, UserCircle, LogOut, ShieldAlert, Cpu } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const { user, logout, setUserDirectly } = useAuth();

  const handleRoleSwitch = (role: 'CUSTOMER' | 'COMPLIANCE_OFFICER' | 'ADMIN') => {
    if (!user) return;
    let email = user.email;
    if (role === 'CUSTOMER') email = 'test@example.com';
    else if (role === 'COMPLIANCE_OFFICER') email = 'officer@example.com';
    else if (role === 'ADMIN') email = 'admin@example.com';

    setUserDirectly({
      ...user,
      role,
      email,
    });
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentTab('wizard')}>
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">TrustID</span>
                <span className="text-xs font-semibold px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full border border-blue-200">
                  Precision Trust
                </span>
              </div>
              <p className="text-xs text-slate-500">Digital Identity Verification Engine</p>
            </div>
          </div>

          {/* Quick Nav / Mode Switcher */}
          <div className="hidden md:flex items-center space-x-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setCurrentTab('wizard')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                currentTab === 'wizard' || currentTab === 'status'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Verification Wizard
            </button>
            <button
              onClick={() => setCurrentTab('compliance')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                currentTab === 'compliance'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Compliance Workbench
            </button>
            <button
              onClick={() => setCurrentTab('admin')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                currentTab === 'admin'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Admin & Audit Trail
            </button>
            <button
              onClick={() => setCurrentTab('partner')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                currentTab === 'partner'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              B2B Developer Console
            </button>
          </div>

          {/* User & Role Controls */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-medium text-slate-800">{user.email}</p>
                  <div className="flex items-center justify-end space-x-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                      {user.role}
                    </span>
                  </div>
                </div>

                {/* Role Switcher Pill */}
                <div className="flex bg-slate-100 p-0.5 rounded-md border border-slate-200">
                  <button
                    onClick={() => handleRoleSwitch('CUSTOMER')}
                    title="Switch to Customer Role"
                    className={`px-2 py-1 text-[10px] font-semibold rounded ${
                      user.role === 'CUSTOMER' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Cust
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('COMPLIANCE_OFFICER')}
                    title="Switch to Compliance Officer Role"
                    className={`px-2 py-1 text-[10px] font-semibold rounded ${
                      user.role === 'COMPLIANCE_OFFICER' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Officer
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('ADMIN')}
                    title="Switch to Admin Role"
                    className={`px-2 py-1 text-[10px] font-semibold rounded ${
                      user.role === 'ADMIN' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Admin
                  </button>
                </div>

                <button
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentTab('login')}
                  className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setCurrentTab('register')}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
