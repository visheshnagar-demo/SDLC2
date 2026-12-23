import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TaskForm from './TaskForm';

describe('TaskForm Component', () => {
  it('renders input field and add button', () => {
    render(<TaskForm onAddTask={vi.fn()} />);
    expect(screen.getByPlaceholderText(/What needs to be done\?/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Task/i })).toBeInTheDocument();
  });

  it('button is disabled when input is empty', () => {
    render(<TaskForm onAddTask={vi.fn()} />);
    const submitBtn = screen.getByRole('button', { name: /Add Task/i });
    expect(submitBtn).toBeDisabled();
  });

  it('calls onAddTask with entered title and clears input on submit', async () => {
    const handleAdd = vi.fn().mockResolvedValue({});
    render(<TaskForm onAddTask={handleAdd} />);

    const input = screen.getByPlaceholderText(/What needs to be done\?/i);
    fireEvent.change(input, { target: { value: 'Buy milk' } });

    const submitBtn = screen.getByRole('button', { name: /Add Task/i });
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(handleAdd).toHaveBeenCalledWith({ title: 'Buy milk' });
      expect(input.value).toBe('');
    });
  });
});
