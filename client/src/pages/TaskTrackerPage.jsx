import React, { useState, useEffect, useCallback } from 'react';
import TopNavBar from '../components/TopNavBar';
import TaskForm from '../components/TaskForm';
import TaskStats from '../components/TaskStats';
import TaskFilterTabs from '../components/TaskFilterTabs';
import TaskList from '../components/TaskList';
import { taskApi } from '../services/api';
import { RefreshCw, AlertCircle } from 'lucide-react';

export default function TaskTrackerPage() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(true);
  const [togglingIds, setTogglingIds] = useState(new Set());
  const [deletingIds, setDeletingIds] = useState(new Set());

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await taskApi.getTasks({ limit: 100 });
      setTasks(data || []);
      setIsOnline(true);
    } catch (err) {
      setError(err.message || 'Could not fetch tasks. Please check your backend connection.');
      setIsOnline(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleAddTask = async ({ title, description = '' }) => {
    setIsAdding(true);
    try {
      const newTask = await taskApi.createTask({ title, description });
      if (newTask) {
        setTasks((prev) => [newTask, ...prev]);
      } else {
        await fetchTasks();
      }
      setIsOnline(true);
    } catch (err) {
      throw err;
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleComplete = async (taskId, isCompleted) => {
    setTogglingIds((prev) => new Set(prev).add(taskId));
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, is_completed: isCompleted } : t))
    );

    try {
      await taskApi.toggleTaskCompletion(taskId, isCompleted);
      setIsOnline(true);
    } catch (err) {
      // Revert on error
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, is_completed: !isCompleted } : t))
      );
      setError(`Failed to update task: ${err.message}`);
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const handleDelete = async (taskId) => {
    setDeletingIds((prev) => new Set(prev).add(taskId));
    const previousTasks = [...tasks];

    // Optimistic delete
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    try {
      await taskApi.deleteTask(taskId);
      setIsOnline(true);
    } catch (err) {
      // Revert on error
      setTasks(previousTasks);
      setError(`Failed to delete task: ${err.message}`);
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.is_completed).length;
  const activeCount = totalCount - completedCount;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <TopNavBar isOnline={isOnline} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error notification banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-2.5">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              type="button"
              onClick={fetchTasks}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-800 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Task Creation Form */}
        <TaskForm onAddTask={handleAddTask} isLoading={isAdding} />

        {/* Summary Statistics */}
        <TaskStats
          total={totalCount}
          completed={completedCount}
          pending={activeCount}
        />

        {/* Filter Tabs & Refresh button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <TaskFilterTabs
            currentFilter={filter}
            onFilterChange={setFilter}
            counts={{
              all: totalCount,
              active: activeCount,
              completed: completedCount,
            }}
          />

          <button
            type="button"
            onClick={fetchTasks}
            disabled={isLoading}
            className="self-end sm:self-auto mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 shadow-sm transition-all"
            title="Refresh task list"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Task Item List */}
        <TaskList
          tasks={tasks}
          filter={filter}
          isLoading={isLoading}
          error={error}
          onToggleComplete={handleToggleComplete}
          onDelete={handleDelete}
          togglingIds={togglingIds}
          deletingIds={deletingIds}
        />
      </main>

      <footer className="py-6 border-t border-slate-200/80 bg-white text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Task Tracker. Simple, clean, and reliable.</p>
      </footer>
    </div>
  );
}
