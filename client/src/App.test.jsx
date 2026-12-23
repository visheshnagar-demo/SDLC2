import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from './App';

vi.mock('./services/api', () => ({
  taskApi: {
    getTasks: vi.fn().mockResolvedValue([
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'Buy groceries',
        is_completed: false,
        created_at: new Date().toISOString(),
      },
    ]),
    createTask: vi.fn(),
    toggleTaskCompletion: vi.fn(),
    deleteTask: vi.fn(),
    checkHealth: vi.fn().mockResolvedValue({ status: 'healthy' }),
  },
}));

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders top navigation bar and heading', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Task Tracker/i })).toBeInTheDocument();
  });

  it('renders task input form', async () => {
    render(<App />);
    expect(screen.getByPlaceholderText(/What needs to be done\?/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Task/i })).toBeInTheDocument();
  });

  it('renders filter tabs', async () => {
    render(<App />);
    expect(screen.getByText('All Tasks')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getAllByText('Completed').length).toBeGreaterThanOrEqual(1);
  });
});
