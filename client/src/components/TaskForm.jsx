import React, { useState } from 'react';
import { PlusCircle, Loader2, AlertCircle } from 'lucide-react';

export default function TaskForm({ onAddTask, isLoading = false }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      setError('Task title cannot be empty');
      return;
    }

    if (trimmed.length > 255) {
      setError('Task title must be 255 characters or fewer');
      return;
    }

    setError('');
    try {
      await onAddTask({ title: trimmed });
      setTitle('');
    } catch (err) {
      setError(err.message || 'Failed to create task');
    }
  };

  const handleChange = (e) => {
    setTitle(e.target.value);
    if (error) setError('');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm mb-6 transition-all duration-200 hover:shadow-md">
      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="task-title-input" className="block text-sm font-semibold text-slate-800">
          Create New Task
        </label>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              id="task-title-input"
              type="text"
              value={title}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="What needs to be done? (e.g. Buy groceries)"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm text-slate-900 placeholder-slate-400 bg-slate-50 focus:bg-white transition-colors duration-150 focus:outline-none focus:ring-2 ${
                error
                  ? 'border-red-300 focus:ring-red-200 focus:border-red-500'
                  : 'border-slate-200 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !title.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-medium text-sm rounded-xl shadow-sm shadow-indigo-100 transition-all duration-150 active:scale-[0.98]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Add Task</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-1.5 text-xs text-red-600 font-medium mt-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>
    </div>
  );
}
