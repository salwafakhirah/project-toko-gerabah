import api from './axios';

export const authApi = {
  // POST /auth/login
  login: async (username, password) => {  // ← PAKAI USERNAME
  try {
    const response = await api.post('/auth/login', { 
      username,  // ← KIRIM USERNAME
      password 
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Login gagal' };
  }
},

  // GET /auth/profile
  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Gagal mengambil profile' };
    }
  },

  // POST /auth/logout
  logout: async (refreshToken) => {
    try {
      const response = await api.post('/auth/logout', { refreshToken });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Logout gagal' };
    }
  },

  // POST /auth/refresh-token
  refreshToken: async (refreshToken) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/auth/refresh-token`,
        { refreshToken }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Refresh token gagal' };
    }
  }
};