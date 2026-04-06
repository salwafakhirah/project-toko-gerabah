// src/api/axios.js
import axios from 'axios';
import { toast } from 'react-toastify';

// Get API URL from environment - PASTIKAN INI
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

console.log('🌐 [Axios] API Base URL:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    console.log(`📤 [API] ${config.method?.toUpperCase()} ${config.url}`, {
      hasToken: !!token,
      baseURL: config.baseURL,
      fullURL: `${config.baseURL}${config.url}`
    });
    
    return config;
  },
  (error) => {
    console.error('❌ [API] Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`📥 [API] ${response.config.url} - Status: ${response.status}`);
    return response;
  },
  (error) => {
    console.error('❌ [API] Response Error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    if (error.response?.status === 401) {
      const token = localStorage.getItem('accessToken');
      if (token && !error.config?.url?.includes('/auth/login')) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        toast.error('Sesi Anda telah berakhir, silakan login kembali');
      }
    }
    
    if (error.response?.status === 404) {
      console.error(`❌ [API] Endpoint not found: ${error.config?.url}`);
    }
    
    if (error.code === 'ECONNABORTED') {
      toast.error('Koneksi timeout, periksa koneksi internet Anda');
    } else if (error.message === 'Network Error') {
      toast.error(`Tidak dapat terhubung ke server di ${API_URL}. Pastikan backend berjalan.`);
    }
    
    return Promise.reject(error);
  }
);

// Test connection function
export const testConnection = async () => {
  try {
    console.log('🔍 [API] Testing connection to:', API_URL);
    const response = await api.get('/health');
    console.log('✅ [API] Connection successful:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.error('❌ [API] Connection failed:', error.message);
    return { success: false, error: error.message };
  }
};

export default api;