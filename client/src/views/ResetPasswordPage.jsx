import React from 'react';
import AuthLayout from '../components/layout/AuthLayout';
import ResetPasswordForm from '../components/auth/ResetPasswordForm';

const ResetPasswordPage = () => {
  return (
    <AuthLayout
      title="Create New Password"
      subtitle="Enter your security token and specify a strong password"
      bannerHeadline="Secure Password Re-Encryption"
      bannerSubtext="Passwords are salted and hashed using BCrypt work factor 12 before persistence to prevent credential stuffing."
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
};

export default ResetPasswordPage;
