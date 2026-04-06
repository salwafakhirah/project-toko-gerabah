import api from './axios';

// Test koneksi database
export const testDbConnection = async () => {
  try {
    const response = await api.get('/db-test');
    console.log('✅ Database terkoneksi:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Database error:', error.response?.data || error.message);
    throw error;
  }
};

// Test login (tanpa token)
export const testLogin = async () => {
  try {
    const response = await api.post('/auth/login', {
      email: 'admin@example.com', // ganti dengan email yang ada di DB Anda
      password: 'password123'      // ganti dengan password yang ada
    });
    console.log('✅ Login sukses:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Login error:', error.response?.data || error.message);
    throw error;
  }
};