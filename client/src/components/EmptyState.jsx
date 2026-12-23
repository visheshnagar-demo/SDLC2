import React from 'react';
import { ClipboardList, CheckCircle2, ListPlus } from 'lucide-react';

export default function EmptyState({ filter = 'all' }) {
  let title = 'No tasks yet';
  let description = 'Add your first task above to start tracking your daily progress.';
  let Icon = ClipboardList;

  if (filter === 'active') {
    title = 'No active tasks';
    description = 'All caught up! Great job finishing all your active tasks.';
    Icon = CheckCircle2;
  } else if (filter === 'completed') {
    title = 'No completed tasks';
    description = 'Complete tasks by checking them off from your active list.';
    Icon = ListPlus;
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 border-dashed p-8 sm:p-12 text-center flex flex-col items-center justify-center my-4 shadow-sm">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 mb-4 shadow-sm">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-base sm:text-lg font-bold text-slate-800 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm">{description}</p>
    </div>
  );
}
