import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { RegisterPage } from './pages/customer/RegisterPage';
import { LoginPage } from './pages/customer/LoginPage';
import { ProfilePage } from './pages/customer/ProfilePage';
import { VerificationWizardPage } from './pages/customer/VerificationWizardPage';
import { StatusPage } from './pages/customer/StatusPage';
import { ComplianceWorkbenchPage } from './pages/compliance/ComplianceWorkbenchPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { PartnerConsolePage } from './pages/partner/PartnerConsolePage';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased font-sans">
      <Navbar />
      <div className="flex-1 flex">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/profile"
            element={
              <AppLayout>
                <ProfilePage />
              </AppLayout>
            }
          />

          <Route
            path="/verify"
            element={
              <AppLayout>
                <VerificationWizardPage />
              </AppLayout>
            }
          />

          <Route
            path="/status"
            element={
              <AppLayout>
                <StatusPage />
              </AppLayout>
            }
          />

          <Route
            path="/compliance"
            element={
              <AppLayout>
                <ComplianceWorkbenchPage />
              </AppLayout>
            }
          />

          <Route
            path="/admin"
            element={
              <AppLayout>
                <AdminDashboardPage />
              </AppLayout>
            }
          />

          <Route
            path="/partner"
            element={
              <AppLayout>
                <PartnerConsolePage />
              </AppLayout>
            }
          />

          <Route path="/" element={<Navigate to="/profile" replace />} />
          <Route path="*" element={<Navigate to="/profile" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
