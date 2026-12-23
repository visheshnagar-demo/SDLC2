import React from 'react';

export default function TaskFilterTabs({
  currentFilter = 'all',
  onFilterChange,
  counts = { all: 0, active: 0, completed: 0 },
}) {
  const tabs = [
    { key: 'all', label: 'All Tasks', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <div className="flex items-center space-x-1 p-1 bg-slate-200/80 rounded-xl mb-4 max-w-md">
      {tabs.map((tab) => {
        const isActive = currentFilter === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onFilterChange(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 ${
              isActive
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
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
