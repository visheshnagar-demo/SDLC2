import React from 'react';
import AuthLayout from '../components/layout/AuthLayout';
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm';

const ForgotPasswordPage = () => {
  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Recover access to your VeriID verification portal"
      bannerHeadline="Enterprise-Grade Recovery Protocols"
      bannerSubtext="Our zero-knowledge recovery mechanism protects against credential theft with cryptographically validated single-use tokens."
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
