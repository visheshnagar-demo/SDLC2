import React from 'react';
import { Check, X } from 'lucide-react';

interface PasswordComplexityMeterProps {
  password: string;
}

export const PasswordComplexityMeter: React.FC<PasswordComplexityMeterProps> = ({ password }) => {
  const requirements = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'Uppercase letter (A-Z)', met: /[A-Z]/.test(password) },
    { label: 'Lowercase letter (a-z)', met: /[a-z]/.test(password) },
    { label: 'Number (0-9)', met: /[0-9]/.test(password) },
    { label: 'Special symbol (!@#$%^&*)', met: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = requirements.filter((r) => r.met).length;

  const getStrengthLabel = () => {
    if (score === 0) return { text: 'Empty', color: 'bg-slate-200 text-slate-500' };
    if (score <= 2) return { text: 'Weak', color: 'bg-red-500 text-red-600' };
    if (score <= 4) return { text: 'Moderate', color: 'bg-amber-500 text-amber-600' };
    return { text: 'Institutional Grade (Strong)', color: 'bg-emerald-600 text-emerald-600' };
  };

  const strength = getStrengthLabel();

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500">Argon2id Complexity:</span>
        <span className={`font-semibold ${strength.color.split(' ')[1]}`}>{strength.text}</span>
      </div>

      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex gap-1">
        {[1, 2, 3, 4, 5].map((index) => (
          <div
            key={index}
            className={`h-full flex-1 rounded-full transition-all duration-300 ${
              index <= score
                ? score <= 2
                  ? 'bg-red-500'
                  : score <= 4
                  ? 'bg-amber-500'
                  : 'bg-emerald-600'
                : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1 pt-1">
        {requirements.map((req, idx) => (
          <div
            key={idx}
            className={`flex items-center space-x-1.5 text-xs transition-colors ${
              req.met ? 'text-emerald-700 font-medium' : 'text-slate-400'
            }`}
          >
            {req.met ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
            )}
            <span className="truncate">{req.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordComplexityMeter;
