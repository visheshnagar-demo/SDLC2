import React from 'react';
import { Check, X } from 'lucide-react';

export const calculatePasswordStrength = (password = '') => {
  const criteria = [
    { id: 'length', label: 'At least 8 characters', met: password.length >= 8 },
    { id: 'uppercase', label: 'Contains uppercase letter (A-Z)', met: /[A-Z]/.test(password) },
    { id: 'lowercase', label: 'Contains lowercase letter (a-z)', met: /[a-z]/.test(password) },
    { id: 'number', label: 'Contains a number (0-9)', met: /[0-9]/.test(password) },
    { id: 'special', label: 'Contains special character (!@#$%^&*)', met: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = criteria.filter((c) => c.met).length;

  let label = 'Very Weak';
  let color = 'bg-red-500';
  let textColor = 'text-red-500';
  let percentage = 20;

  if (score === 0) {
    percentage = 0;
    label = 'Enter a password';
    color = 'bg-slate-300';
    textColor = 'text-slate-400';
  } else if (score <= 2) {
    percentage = 35;
    label = 'Weak';
    color = 'bg-red-500';
    textColor = 'text-red-600';
  } else if (score === 3) {
    percentage = 60;
    label = 'Moderate';
    color = 'bg-amber-500';
    textColor = 'text-amber-600';
  } else if (score === 4) {
    percentage = 80;
    label = 'Strong';
    color = 'bg-blue-600';
    textColor = 'text-blue-600';
  } else if (score === 5) {
    percentage = 100;
    label = 'Excellent';
    color = 'bg-emerald-600';
    textColor = 'text-emerald-600';
  }

  return { criteria, score, label, color, textColor, percentage };
};

const PasswordComplexityMeter = ({ password = '' }) => {
  const { criteria, label, color, textColor, percentage } = calculatePasswordStrength(password);

  if (!password) {
    return null;
  }

  return (
    <div className="mt-2 space-y-2 text-xs" data-testid="password-complexity-meter">
      <div className="flex justify-between items-center mb-1">
        <span className="text-slate-500">Password Strength:</span>
        <span className={`font-semibold ${textColor}`}>{label}</span>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Criteria Checklist */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1.5">
        {criteria.map((item) => (
          <div
            key={item.id}
            className={`flex items-center gap-1.5 transition-colors ${
              item.met ? 'text-emerald-700 font-medium' : 'text-slate-400'
            }`}
          >
            {item.met ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordComplexityMeter;
