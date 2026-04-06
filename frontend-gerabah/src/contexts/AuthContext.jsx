// src/contexts/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { testConnection } from '../api/axios';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const token = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');
    
    console.log('🔍 [Auth] Checking session:', { 
      hasToken: !!token, 
      hasStoredUser: !!storedUser,
      apiUrl: api.defaults.baseURL
    });
    
    if (!token || !storedUser) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/api/auth/profile');
      console.log('✅ [Auth] Profile fetched:', response.data);
      
      const userData = response.data.user || response.data;
      setUser(userData);
      
    } catch (error) {
      console.error('❌ [Auth] Check user error:', error.response?.status, error.message);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    console.log('🔐 [Auth] Login function called');
    console.log('📝 [Auth] Username:', username);
    console.log('📝 [Auth] Password length:', password?.length || 0);
    console.log('📡 [Auth] API URL:', api.defaults.baseURL);
    
    if (!username || !password) {
      console.error('❌ [Auth] Missing username or password');
      toast.error('Username dan password harus diisi');
      return { success: false, error: 'Missing credentials' };
    }
    
    try {
      const connectionTest = await testConnection();
      if (!connectionTest.success) {
        console.error('❌ [Auth] Cannot connect to server');
        toast.error(`Tidak dapat terhubung ke server di ${api.defaults.baseURL}`);
        return { success: false, error: 'Connection failed' };
      }
      
      console.log('📡 [Auth] Sending POST to: /api/auth/login');
      
      const response = await api.post('/api/auth/login', { 
        username: username.trim(), 
        password 
      });
      
      console.log('✅ [Auth] Login response received');
      console.log('✅ [Auth] Response status:', response.status);
      
      const { accessToken, refreshToken, user: userData } = response.data;
      
      if (!accessToken) {
        console.error('❌ [Auth] No accessToken in response');
        throw new Error('No access token received');
      }
      
      if (!userData) {
        console.error('❌ [Auth] No user data in response');
        throw new Error('No user data received');
      }
      
      if (!userData.role) {
        console.error('❌ [Auth] No role in user data:', userData);
        userData.role = userData.role === 'admin' ? 'admin' : 'kasir';
      }
      
      console.log('✅ [Auth] Login successful!');
      console.log('👤 [Auth] User details:', {
        id: userData.id,
        username: userData.username,
        role: userData.role,
        email: userData.email
      });
      
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      const roleDisplay = userData.role === 'admin' ? 'Admin' : 
                          userData.role === 'kasir' ? 'Kasir' : 
                          userData.role === 'customer' ? 'Customer' : 'User';
      toast.success(`Login berhasil sebagai ${roleDisplay}`);
      
      return { 
        success: true, 
        role: userData.role,
        user: userData 
      };
      
    } catch (error) {
      console.error('❌ [Auth] Login error DETAILS:');
      console.error('  - Message:', error.message);
      console.error('  - Response status:', error.response?.status);
      console.error('  - Response data:', error.response?.data);
      console.error('  - Request URL:', error.config?.url);
      console.error('  - BaseURL:', error.config?.baseURL);
      
      if (error.code === 'ECONNABORTED') {
        toast.error('Koneksi timeout, periksa koneksi internet Anda');
      } else if (error.message === 'Network Error') {
        toast.error(`Tidak dapat terhubung ke server di ${api.defaults.baseURL}`);
      } else if (error.response?.status === 401) {
        toast.error('Username atau password salah');
      } else if (error.response?.status === 404) {
        toast.error(`Endpoint /api/auth/login tidak ditemukan. Periksa backend di port 4000`);
      } else if (error.response?.status === 500) {
        toast.error('Server error, silakan coba lagi nanti');
      } else {
        toast.error(error.response?.data?.message || 'Login gagal, silakan coba lagi');
      }
      
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    console.log('🔐 [Auth] Logging out...');
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (refreshToken) {
      try {
        await api.post('/api/auth/logout', { refreshToken });
        console.log('✅ [Auth] Logout API call successful');
      } catch (error) {
        console.error('❌ [Auth] Logout error:', error);
      }
    }
    
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    
    navigate('/login');
    toast.success('Logout berhasil');
  };

  const register = async (userData) => {
    console.log('📝 [Auth] Registering new user:', userData.username);
    try {
      const response = await api.post('/api/auth/register', userData);
      console.log('✅ [Auth] Registration successful:', response.data);
      toast.success('User berhasil ditambahkan');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('❌ [Auth] Register error:', error);
      toast.error(error.response?.data?.message || 'Registrasi gagal');
      return { success: false };
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isKasir: user?.role === 'kasir'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};