import axios from 'axios';

const rawBaseUrl =
  window.__ENV__?.VITE_API_BASE_URL ||
  window.__ENV__?.API_BASE_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8080';

// All API modules already prefix paths with /api/v1/...; strip trailing /api if present
// (e.g. from Harness Get_Backend_URL appending /api to the Cloud Run service URL).
const BASE_URL = rawBaseUrl.replace(/\/api\/?$/, '');

export const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const token = window.localStorage.getItem('auth_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {
    // ignore
  }
  return config;
});

export default axiosClient;
