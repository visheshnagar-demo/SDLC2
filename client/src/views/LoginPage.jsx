import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/layout/AuthLayout';
import LoginForm from '../components/auth/LoginForm';

const LoginPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/profile');
    }
  }, [isAuthenticated, navigate]);

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to your VeriID verification portal"
      bannerHeadline="Identity Verification Built on Trust"
      bannerSubtext="Secure access to customer document verification, real-time facial biometric scans, and compliance auditing."
    >
      <LoginForm />
    </AuthLayout>
  );
};

export default LoginPage;
