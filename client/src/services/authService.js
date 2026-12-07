import { authApi } from '../api/authApi';
import { userApi } from '../api/userApi';

export const authService = {
  register: (payload) => authApi.register(payload),
  login: (payload) => authApi.login(payload),
  getProfile: () => userApi.getProfile(),
  updateProfile: (payload) => userApi.updateProfile(payload),
  getActiveSessions: () => userApi.getActiveSessions(),
};

export default authService;
