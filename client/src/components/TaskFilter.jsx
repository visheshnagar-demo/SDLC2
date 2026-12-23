import React from 'react';

/**
 * TaskFilter Component
 * Provides filter controls (All, Active, Completed) for task list filtering.
 */
export default function TaskFilter({
  currentFilter = 'all',
  filter,
  onFilterChange,
  setFilter,
  counts = { all: 0, active: 0, completed: 0 },
}) {
  const activeFilter = filter !== undefined ? filter : currentFilter;
  const handleFilterChange = onFilterChange || setFilter || (() => {});

  const filterOptions = [
    { key: 'all', label: 'All Tasks', count: counts.all ?? counts.total ?? 0 },
    { key: 'active', label: 'Active', count: counts.active ?? counts.pending ?? 0 },
    { key: 'completed', label: 'Completed', count: counts.completed ?? 0 },
  ];

  return (
    <div
      className="flex items-center space-x-1 p-1 bg-slate-200/80 rounded-xl mb-4 max-w-md"
      data-testid="task-filter"
      role="group"
      aria-label="Task status filter"
    >
      {filterOptions.map((tab) => {
        const isActive = activeFilter === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => handleFilterChange(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 ${
              isActive
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
            aria-pressed={isActive}
            data-testid={`filter-${tab.key}`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                isActive
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-slate-300 text-slate-700'
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export { TaskFilter };
