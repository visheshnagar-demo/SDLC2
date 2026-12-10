import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/layout/AuthLayout';
import RegisterForm from '../components/auth/RegisterForm';

const RegisterPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/profile');
    }
  }, [isAuthenticated, navigate]);

  return (
    <AuthLayout
      title="Create VeriID Account"
      subtitle="Start your digital identity verification in seconds"
      bannerHeadline="Streamline Customer Onboarding"
      bannerSubtext="Register your account to securely upload KYC documents and complete AI biometric checks with instant verification."
    >
      <RegisterForm />
    </AuthLayout>
  );
};

export default RegisterPage;
