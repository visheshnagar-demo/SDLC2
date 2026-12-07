import api from './api';

export const authService = {
  async register({ email, password, phoneNumber, phone_number }) {
    const payload = {
      email,
      password,
      phone_number: phone_number || phoneNumber || null,
      phoneNumber: phoneNumber || phone_number || null,
    };
    const response = await api.post('/api/v1/auth/register', payload);
    return response.data;
  },

  async login({ email, password }) {
    const response = await api.post('/api/v1/auth/login', { email, password });
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get('/api/v1/users/me');
    return response.data;
  },

  async updateProfile({ phoneNumber, phone_number }) {
    const payload = {
      phone_number: phone_number || phoneNumber || '',
      phoneNumber: phoneNumber || phone_number || '',
    };
    const response = await api.put('/api/v1/users/me', payload);
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export default authService;
