import React from 'react';
import TaskItem from './TaskItem';
import EmptyState from './EmptyState';
import { Loader2, AlertCircle } from 'lucide-react';

export default function TaskList({
  tasks = [],
  filter = 'all',
  isLoading = false,
  error = null,
  onToggleComplete,
  onDelete,
  togglingIds = new Set(),
  deletingIds = new Set(),
}) {
  if (isLoading && tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col items-center justify-center space-y-3 shadow-sm min-h-[200px]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading tasks...</p>
      </div>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700 shadow-sm">
        <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-2" />
        <p className="text-sm font-semibold">Failed to load tasks</p>
        <p className="text-xs text-red-600 mt-1">{error}</p>
      </div>
    );
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.is_completed;
    if (filter === 'completed') return task.is_completed;
    return true;
  });

  if (filteredTasks.length === 0) {
    return <EmptyState filter={filter} />;
  }

  return (
    <div className="space-y-2.5">
      {filteredTasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggleComplete={onToggleComplete}
          onDelete={onDelete}
          isToggling={togglingIds.has(task.id)}
          isDeleting={deletingIds.has(task.id)}
        />
      ))}
    </div>
  );
}
