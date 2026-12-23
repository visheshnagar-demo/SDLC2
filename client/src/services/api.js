const rawBase =
  (typeof window !== 'undefined' && (window.__ENV__?.VITE_API_BASE_URL || window.__ENV__?.API_BASE_URL)) ||
  import.meta.env?.VITE_API_BASE_URL ||
  'http://localhost:8000';

const BASE_URL = rawBase.replace(/\/api\/?$/, '');

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);

    if (response.status === 204) {
      return null;
    }

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { detail: `HTTP error ${response.status}: ${response.statusText}` };
      }
      const message = errorData?.detail || errorData?.message || `Request failed with status ${response.status}`;
      throw new Error(message);
    }

    return await response.json();
  } catch (error) {
    console.error(`API Error on ${options.method || 'GET'} ${endpoint}:`, error);
    throw error;
  }
}

export const taskApi = {
  async getTasks(params = {}) {
    const query = new URLSearchParams();
    if (params.skip !== undefined) query.append('skip', params.skip);
    if (params.limit !== undefined) query.append('limit', params.limit);
    if (params.is_completed !== undefined && params.is_completed !== null) {
      query.append('is_completed', params.is_completed);
    }

    const qs = query.toString();
    const endpoint = `/api/v1/tasks${qs ? `?${qs}` : ''}`;
    const data = await request(endpoint, { method: 'GET' });

    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray(data.items)) {
      return data.items;
    }
    if (data && Array.isArray(data.tasks)) {
      return data.tasks;
    }
    return [];
  },

  async createTask({ title, description = '' }) {
    return await request('/api/v1/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, description }),
    });
  },

  async updateTask(taskId, updates) {
    return await request(`/api/v1/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async toggleTaskCompletion(taskId, isCompleted) {
    return await request(`/api/v1/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_completed: isCompleted }),
    });
  },

  async deleteTask(taskId) {
    return await request(`/api/v1/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },

  async checkHealth() {
    return await request('/api/v1/health', { method: 'GET' });
  },
};

export default taskApi;
