import React, { useState } from 'react';
import { Trash2, Check, Clock, Loader2 } from 'lucide-react';

export default function TaskItem({
  task,
  onToggleComplete,
  onDelete,
  isToggling = false,
  isDeleting = false,
}) {
  const [localHover, setLocalHover] = useState(false);

  const formattedDate = task.created_at
    ? new Date(task.created_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div
      onMouseEnter={() => setLocalHover(true)}
      onMouseLeave={() => setLocalHover(false)}
      className={`group flex items-center justify-between p-4 rounded-xl border transition-all duration-150 ${
        task.is_completed
          ? 'bg-slate-50/80 border-slate-200/80 opacity-80'
          : 'bg-white border-slate-200 shadow-sm hover:border-indigo-200 hover:shadow'
      }`}
    >
      <div className="flex items-center space-x-3.5 flex-1 min-w-0 mr-3">
        {/* Checkbox button */}
        <button
          type="button"
          aria-label={task.is_completed ? 'Mark task as incomplete' : 'Mark task as complete'}
          onClick={() => onToggleComplete(task.id, !task.is_completed)}
          disabled={isToggling || isDeleting}
          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-150 flex-shrink-0 ${
            task.is_completed
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-200'
              : 'border-slate-300 hover:border-indigo-500 bg-white'
          }`}
        >
          {isToggling ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
          ) : task.is_completed ? (
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          ) : null}
        </button>

        {/* Task Title & Details */}
        <div className="flex-1 min-w-0">
          <p
            className={`text-sm sm:text-base font-medium break-words transition-all duration-150 ${
              task.is_completed
                ? 'line-through text-slate-400'
                : 'text-slate-800'
            }`}
          >
            {task.title}
          </p>

          {formattedDate && (
            <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
              <Clock className="w-3 h-3" />
              <span>{formattedDate}</span>
            </div>
          )}
        </div>
      </div>

      {/* Delete Action Button */}
      <div className="flex items-center space-x-1 flex-shrink-0">
        <button
          type="button"
          aria-label="Delete task"
          onClick={() => onDelete(task.id)}
          disabled={isDeleting || isToggling}
          className={`p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-red-200 ${
            localHover ? 'opacity-100' : 'sm:opacity-70 opacity-100'
          }`}
          title="Delete task"
        >
          {isDeleting ? (
            <Loader2 className="w-4 h-4 animate-spin text-red-500" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
