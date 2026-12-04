import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { VerificationWizardPage } from './pages/customer/VerificationWizardPage';
import { ComplianceWorkbenchPage } from './pages/compliance/ComplianceWorkbenchPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { B2BCredentialManagerPage } from './pages/partner/B2BCredentialManagerPage';
import { LoginPage } from './pages/customer/LoginPage';
import { RegisterPage } from './pages/customer/RegisterPage';
import { StatusPage } from './pages/customer/StatusPage';

export const App: React.FC = () => {
  const { user } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('wizard');

  const renderContent = () => {
    switch (currentTab) {
      case 'wizard':
        return <VerificationWizardPage onViewAudit={() => setCurrentTab('admin')} />;
      case 'status':
        return (
          <StatusPage
            application={null}
            ocrData={null}
            biometricData={null}
            onReset={() => setCurrentTab('wizard')}
            onViewAudit={() => setCurrentTab('admin')}
          />
        );
      case 'compliance':
        return <ComplianceWorkbenchPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'partner':
        return <B2BCredentialManagerPage />;
      case 'login':
        return (
          <LoginPage
            onSuccess={() => setCurrentTab('wizard')}
            onSwitchToRegister={() => setCurrentTab('register')}
          />
        );
      case 'register':
        return (
          <RegisterPage
            onSuccess={() => setCurrentTab('wizard')}
            onSwitchToLogin={() => setCurrentTab('login')}
          />
        );
      default:
        return <VerificationWizardPage onViewAudit={() => setCurrentTab('admin')} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {renderContent()}
        </main>
      </div>

      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>TrustID &copy; 2026. Precision Trust Identity Verification Platform.</span>
          <span className="font-mono text-[11px] text-slate-500">
            WORM Audit Log SHA-256 Chained | ISO/IEC 30107 PAD Compliant
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
