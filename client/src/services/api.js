import axios from 'axios';

const rawBase =
  window.__ENV__?.VITE_API_BASE_URL ||
  window.__ENV__?.API_BASE_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8080';

export const BASE_URL = rawBase.replace(/\/api\/?$/, '');

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('veriid_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Don't auto-redirect if already on auth routes
      const publicPaths = ['/login', '/register', '/forgot-password', '/reset-password'];
      if (!publicPaths.some((p) => window.location.pathname.startsWith(p))) {
        localStorage.removeItem('veriid_token');
        localStorage.removeItem('veriid_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: async (userData) => {
    const response = await apiClient.post('/api/v1/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await apiClient.post('/api/v1/auth/login', credentials);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/api/v1/auth/me');
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await apiClient.post('/api/v1/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, newPassword) => {
    const response = await apiClient.post('/api/v1/auth/reset-password', {
      token,
      new_password: newPassword,
    });
    return response.data;
  },
};

export const verificationApi = {
  getMyVerification: async () => {
    const response = await apiClient.get('/api/v1/verifications/me');
    return response.data;
  },

  createVerification: async (data = {}) => {
    const response = await apiClient.post('/api/v1/verifications', data);
    return response.data;
  },

  getVerificationById: async (id) => {
    const response = await apiClient.get(`/api/v1/verifications/${id}`);
    return response.data;
  },
};

export const documentApi = {
  uploadDocument: async (applicationId, formData, onUploadProgress) => {
    const response = await apiClient.post(
      `/api/v1/verifications/${applicationId}/documents`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress,
      }
    );
    return response.data;
  },

  getDocuments: async (applicationId) => {
    const response = await apiClient.get(`/api/v1/verifications/${applicationId}/documents`);
    return response.data;
  },

  getDocumentById: async (applicationId, docId) => {
    const response = await apiClient.get(
      `/api/v1/verifications/${applicationId}/documents/${docId}`
    );
    return response.data;
  },

  reprocessDocument: async (applicationId, docId) => {
    const response = await apiClient.post(
      `/api/v1/verifications/${applicationId}/documents/${docId}/reprocess`
    );
    return response.data;
  },
};

export default apiClient;
