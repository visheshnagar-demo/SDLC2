import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TaskFilter from './TaskFilter';

describe('TaskFilter Component', () => {
  const mockCounts = {
    all: 5,
    active: 3,
    completed: 2,
  };

  it('renders all filter options with counts', () => {
    render(
      <TaskFilter
        currentFilter="all"
        onFilterChange={vi.fn()}
        counts={mockCounts}
      />
    );

    expect(screen.getByText('All Tasks')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('calls onFilterChange when a filter button is clicked', () => {
    const handleFilterChange = vi.fn();
    render(
      <TaskFilter
        currentFilter="all"
        onFilterChange={handleFilterChange}
        counts={mockCounts}
      />
    );

    fireEvent.click(screen.getByTestId('filter-active'));
    expect(handleFilterChange).toHaveBeenCalledWith('active');

    fireEvent.click(screen.getByTestId('filter-completed'));
    expect(handleFilterChange).toHaveBeenCalledWith('completed');

    fireEvent.click(screen.getByTestId('filter-all'));
    expect(handleFilterChange).toHaveBeenCalledWith('all');
  });

  it('highlights the active filter button', () => {
    render(
      <TaskFilter
        currentFilter="completed"
        onFilterChange={vi.fn()}
        counts={mockCounts}
      />
    );

    const completedBtn = screen.getByTestId('filter-completed');
    expect(completedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(completedBtn.className).toContain('bg-white');

    const activeBtn = screen.getByTestId('filter-active');
    expect(activeBtn).toHaveAttribute('aria-pressed', 'false');
  });
});
