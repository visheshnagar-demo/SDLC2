import React from 'react';
import { VerificationWizardPage } from '../pages/customer/VerificationWizardPage';

interface CustomerVerificationWizardProps {
  onViewAudit?: () => void;
}

export const CustomerVerificationWizard: React.FC<CustomerVerificationWizardProps> = ({ onViewAudit }) => {
  return <VerificationWizardPage onViewAudit={onViewAudit} />;
};

export default CustomerVerificationWizard;
