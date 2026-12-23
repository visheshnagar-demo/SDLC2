import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TaskItem from './TaskItem';

describe('TaskItem Component', () => {
  const mockTask = {
    id: 'test-task-1',
    title: 'Clean the kitchen',
    is_completed: false,
    created_at: new Date().toISOString(),
  };

  it('renders task title correctly', () => {
    render(
      <TaskItem
        task={mockTask}
        onToggleComplete={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(screen.getByText('Clean the kitchen')).toBeInTheDocument();
  });

  it('calls onToggleComplete when checkbox button is clicked', () => {
    const handleToggle = vi.fn();
    render(
      <TaskItem
        task={mockTask}
        onToggleComplete={handleToggle}
        onDelete={vi.fn()}
      />
    );

    const toggleBtn = screen.getByRole('button', { name: /Mark task as complete/i });
    fireEvent.click(toggleBtn);

    expect(handleToggle).toHaveBeenCalledWith('test-task-1', true);
  });

  it('calls onDelete when delete button is clicked', () => {
    const handleDelete = vi.fn();
    render(
      <TaskItem
        task={mockTask}
        onToggleComplete={vi.fn()}
        onDelete={handleDelete}
      />
    );

    const deleteBtn = screen.getByRole('button', { name: /Delete task/i });
    fireEvent.click(deleteBtn);

    expect(handleDelete).toHaveBeenCalledWith('test-task-1');
  });

  it('renders completed task with strikethrough styling and completed aria label', () => {
    const completedTask = { ...mockTask, is_completed: true };
    render(
      <TaskItem
        task={completedTask}
        onToggleComplete={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const toggleBtn = screen.getByRole('button', { name: /Mark task as incomplete/i });
    expect(toggleBtn).toBeInTheDocument();

    const titleEl = screen.getByText('Clean the kitchen');
    expect(titleEl.className).toContain('line-through');
  });
});
