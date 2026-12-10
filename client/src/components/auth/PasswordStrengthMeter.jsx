import React from 'react';
import { Check, X } from 'lucide-react';

export const calculateStrength = (password = '') => {
  let score = 0;
  if (!password) return { score: 0, label: 'None', color: 'bg-slate-200', checks: [] };

  const checks = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'Contains uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Contains a number (0-9)', met: /[0-9]/.test(password) },
    { label: 'Contains special character (!@#$%^&*)', met: /[^A-Za-z0-9]/.test(password) },
  ];

  checks.forEach((c) => {
    if (c.met) score += 1;
  });

  let label = 'Weak';
  let color = 'bg-red-500';

  if (score === 2) {
    label = 'Fair';
    color = 'bg-amber-500';
  } else if (score === 3) {
    label = 'Good';
    color = 'bg-blue-500';
  } else if (score === 4) {
    label = 'Strong';
    color = 'bg-emerald-500';
  }

  return { score, label, color, checks };
};

const PasswordStrengthMeter = ({ password = '' }) => {
  const { score, label, color, checks } = calculateStrength(password);

  if (!password) return null;

  return (
    <div className="mt-2 space-y-2">
      {/* 4-Bar visual score indicator */}
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4].map((bar) => (
          <div
            key={bar}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              score >= bar ? color : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <div className="flex justify-between items-center text-xs">
        <span className="text-text-secondary">Password Strength:</span>
        <span className={`font-semibold ${score >= 3 ? 'text-emerald-700' : score === 2 ? 'text-amber-700' : 'text-red-700'}`}>
          {label}
        </span>
      </div>

      {/* Rules list */}
      <div className="grid grid-cols-2 gap-1 pt-1">
        {checks.map((rule, idx) => (
          <div key={idx} className="flex items-center gap-1.5 text-[11px]">
            {rule.met ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span className={rule.met ? 'text-emerald-700 font-medium' : 'text-slate-400'}>
              {rule.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordStrengthMeter;
