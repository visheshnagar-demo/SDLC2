import React from 'react';
import { ListTodo, CheckCircle2, Clock } from 'lucide-react';

export default function TaskStats({ total = 0, completed = 0, pending = 0 }) {
  const stats = [
    {
      label: 'Total Tasks',
      value: total,
      icon: ListTodo,
      color: 'text-slate-700',
      bgColor: 'bg-slate-100',
      borderColor: 'border-slate-200',
      badgeColor: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Pending',
      value: pending,
      icon: Clock,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-100',
      badgeColor: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-100',
      badgeColor: 'bg-emerald-50 text-emerald-700',
    },
  ];

  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {stats.map((item) => {
          const IconComponent = item.icon;
          return (
            <div
              key={item.label}
              className={`bg-white rounded-2xl border ${item.borderColor} p-4 sm:p-5 flex items-center justify-between shadow-sm transition-all duration-150 hover:shadow-md`}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {item.value}
                </p>
              </div>
              <div className={`w-11 h-11 rounded-xl ${item.bgColor} flex items-center justify-center ${item.color}`}>
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {total > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-600 mb-1.5">
            <span>Progress</span>
            <span>{completionPercentage}% completed</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
