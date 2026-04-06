// src/pages/auth/Login.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomer } from '../../contexts/CustomerContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  FiMail, FiLock, FiLogIn, FiUser, FiEye, FiEyeOff,
  FiAlertCircle, FiLoader, FiUsers, FiShoppingBag,
  FiArrowRight, FiCheckCircle, FiServer, FiShield
} from 'react-icons/fi';

export default function Login() {
  // ==========================================
  // STATE
  // ==========================================
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loginMethod, setLoginMethod] = useState('auto');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('login'); // login, register
  const [registerData, setRegisterData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  // ==========================================
  // HOOKS
  // ==========================================
  const { login: adminLogin, user, isAuthenticated } = useAuth();
  const { login: customerLogin, register: customerRegister, customer, isAuthenticated: isCustomerAuthenticated } = useCustomer();
  const navigate = useNavigate();

  // ==========================================
  // CHECK EXISTING SESSION
  // ==========================================
  useEffect(() => {
    console.log('🔍 [Login] Component mounted');
    console.log('📊 [Login] Auth State:', { 
      userExists: !!user, 
      userRole: user?.role,
      customerExists: !!customer,
      isAuthenticated,
      isCustomerAuthenticated 
    });
    
    // Check Admin/Kasir session
    if (isAuthenticated && user) {
      console.log('✅ [Login] User already logged in as:', user.role);
      redirectByRole(user.role);
      return;
    }
    
    // Check Customer session
    if (isCustomerAuthenticated && customer) {
      console.log('✅ [Login] Customer already logged in');
      redirectByRole('customer');
      return;
    }
    
    // Load saved credentials
    loadSavedCredentials();
    
    // Test API connection
    testApiConnection();
  }, []);

  // ==========================================
  // REDIRECT BY ROLE
  // ==========================================
  const redirectByRole = (role) => {
    console.log('🚀 [Login] Redirecting based on role:', role);
    
    const routes = {
      admin: '/admin/dashboard',
      kasir: '/kasir/dashboard',
      customer: '/customer/products'
    };
    
    const redirectPath = routes[role];
    if (redirectPath) {
      setTimeout(() => {
        navigate(redirectPath, { replace: true });
      }, 500);
    } else {
      console.warn('⚠️ [Login] Unknown role:', role);
      navigate('/', { replace: true });
    }
  };

  // ==========================================
  // LOAD SAVED CREDENTIALS
  // ==========================================
  const loadSavedCredentials = () => {
    const savedIdentifier = localStorage.getItem('remembered_identifier');
    const savedMethod = localStorage.getItem('remembered_method');
    
    if (savedIdentifier && savedMethod) {
      console.log('🔍 [Login] Loading saved credentials:', { savedIdentifier, savedMethod });
      setIdentifier(savedIdentifier);
      setLoginMethod(savedMethod);
      setRememberMe(true);
    }
  };

  // ==========================================
  // TEST API CONNECTION
  // ==========================================
  const testApiConnection = async () => {
    try {
      console.log('🔍 [Login] Testing API connection...');
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      console.log('📡 [Login] API URL:', apiUrl);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${apiUrl}/health`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log('✅ [Login] API connection OK');
        setApiStatus('connected');
      } else {
        console.warn('⚠️ [Login] API connection failed with status:', response.status);
        setApiStatus('disconnected');
      }
    } catch (error) {
      console.error('❌ [Login] API connection error:', error.message);
      setApiStatus('disconnected');
    }
  };

  // ==========================================
  // HANDLE LOGIN SUBMIT
  // ==========================================
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🔐 [Login] Form submitted');
    console.log('📝 [Login] Identifier:', identifier);
    console.log('📝 [Login] Login method:', loginMethod);
    console.log('📝 [Login] Password length:', password.length);
    
    // Validation
    if (!identifier || !password) {
      toast.error('Username/Email dan password harus diisi');
      return;
    }
    
    setIsLoading(true);
    
    try {
      let result = null;
      
      // Determine login type
      const isEmailLogin = identifier.includes('@');
      const isAdminKasirLogin = loginMethod === 'admin' || 
                                 (loginMethod === 'auto' && !isEmailLogin);
      const isCustomerLogin = loginMethod === 'customer' || 
                               (loginMethod === 'auto' && isEmailLogin);
      
      console.log('🔍 [Login] Login type detection:', {
        isEmailLogin,
        isAdminKasirLogin,
        isCustomerLogin
      });
      
      // Try Admin/Kasir login
      if (isAdminKasirLogin) {
        console.log('📡 [Login] Attempting Admin/Kasir login with:', identifier);
        result = await adminLogin(identifier, password);
        console.log('📡 [Login] Admin/Kasir result:', result);
        
        if (result && result.success) {
          handleLoginSuccess(result);
          return;
        }
      }
      
      // Try Customer login
      if (isCustomerLogin) {
        console.log('📡 [Login] Attempting Customer login with:', identifier);
        result = await customerLogin(identifier, password);
        console.log('📡 [Login] Customer result:', result);
        
        if (result && result.success) {
          handleLoginSuccess(result);
          return;
        }
      }
      
      // If we get here, login failed
      console.error('❌ [Login] All login attempts failed');
      toast.error('Username/email atau password salah');
      
    } catch (error) {
      console.error('❌ [Login] Unexpected error:', error);
      toast.error('Terjadi kesalahan, silakan coba lagi');
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // HANDLE REGISTER SUBMIT
  // ==========================================
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    console.log('📝 [Register] Form submitted');
    
    // Validation
    if (!registerData.name || !registerData.email || !registerData.password) {
      toast.error('Semua field harus diisi');
      return;
    }
    
    if (registerData.password !== registerData.confirmPassword) {
      toast.error('Password dan konfirmasi password tidak cocok');
      return;
    }
    
    if (registerData.password.length < 6) {
      toast.error('Password minimal 6 karakter');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerData.email)) {
      toast.error('Format email tidak valid');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await customerRegister({
        name: registerData.name,
        username: registerData.username || registerData.email.split('@')[0],
        email: registerData.email,
        password: registerData.password
      });
      
      if (result && result.success) {
        console.log('✅ [Register] Registration successful');
        setActiveTab('login');
        toast.success('Pendaftaran berhasil! Silakan login');
      }
    } catch (error) {
      console.error('❌ [Register] Error:', error);
      toast.error('Pendaftaran gagal, silakan coba lagi');
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================
  // HANDLE LOGIN SUCCESS
  // ==========================================
  const handleLoginSuccess = (result) => {
    console.log('✅ [Login] Login SUCCESS!', {
      role: result.role,
      userId: result.user?.id,
      username: result.user?.username || result.user?.email
    });
    
    // Save remember me preference
    if (rememberMe) {
      localStorage.setItem('remembered_identifier', identifier);
      localStorage.setItem('remembered_method', loginMethod);
    } else {
      localStorage.removeItem('remembered_identifier');
      localStorage.removeItem('remembered_method');
    }
    
    // Show success message
    let roleDisplay = '';
    if (result.role === 'admin') roleDisplay = 'Admin';
    else if (result.role === 'kasir') roleDisplay = 'Kasir';
    else if (result.role === 'customer') roleDisplay = 'Customer';
    else roleDisplay = 'User';
    
    toast.success(`Login berhasil sebagai ${roleDisplay}`);
    
    // Redirect
    redirectByRole(result.role);
  };

  // ==========================================
  // DEMO CREDENTIALS
  // ==========================================
  const fillDemoCredentials = (type) => {
    console.log('📝 [Login] Filling demo credentials for:', type);
    
    const demos = {
      admin: { identifier: 'admin', password: 'admin123', method: 'admin', message: 'Demo Admin: username=admin, password=admin123' },
      kasir: { identifier: 'kasir', password: 'kasir123', method: 'admin', message: 'Demo Kasir: username=kasir, password=kasir123' },
      customer: { identifier: 'customer@email.com', password: 'customer123', method: 'customer', message: 'Demo Customer: email=customer@email.com, password=customer123' }
    };
    
    const demo = demos[type];
    if (demo) {
      setIdentifier(demo.identifier);
      setPassword(demo.password);
      setLoginMethod(demo.method);
      toast.info(demo.message);
    }
  };

  // ==========================================
  // RENDER LOGIN FORM
  // ==========================================
  const renderLoginForm = () => (
    <form onSubmit={handleLoginSubmit} className="space-y-6">
      {/* Role Selector */}
      <div className="flex gap-2 mb-6 p-1 bg-gray-100 rounded-lg">
        {[
          { value: 'auto', label: '🤖 Auto', icon: null },
          { value: 'admin', label: '👑 Admin/Kasir', icon: null },
          { value: 'customer', label: '👤 Customer', icon: null }
        ].map((method) => (
          <button
            key={method.value}
            type="button"
            onClick={() => setLoginMethod(method.value)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              loginMethod === method.value 
                ? 'bg-white text-terracotta-600 shadow' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {method.label}
          </button>
        ))}
      </div>

      {/* Demo Credentials Buttons */}
      <div className="mb-6 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => fillDemoCredentials('admin')}
          className="px-3 py-2 text-xs bg-terracotta-50 text-terracotta-600 rounded-lg hover:bg-terracotta-100 transition-colors flex items-center justify-center gap-1"
        >
          <FiShield size={12} />
          Demo Admin
        </button>
        <button
          type="button"
          onClick={() => fillDemoCredentials('kasir')}
          className="px-3 py-2 text-xs bg-terracotta-50 text-terracotta-600 rounded-lg hover:bg-terracotta-100 transition-colors flex items-center justify-center gap-1"
        >
          <FiUsers size={12} />
          Demo Kasir
        </button>
        <button
          type="button"
          onClick={() => fillDemoCredentials('customer')}
          className="px-3 py-2 text-xs bg-terracotta-50 text-terracotta-600 rounded-lg hover:bg-terracotta-100 transition-colors flex items-center justify-center gap-1"
        >
          <FiShoppingBag size={12} />
          Demo Customer
        </button>
      </div>

      {/* Username/Email Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {loginMethod === 'admin' ? 'Username' : 
           loginMethod === 'customer' ? 'Email' : 
           'Username / Email'}
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {loginMethod === 'admin' ? (
              <FiUser className="text-gray-400" />
            ) : loginMethod === 'customer' ? (
              <FiMail className="text-gray-400" />
            ) : (
              <div className="text-gray-400">
                {identifier.includes('@') ? <FiMail /> : <FiUser />}
              </div>
            )}
          </div>
          <input
            type={loginMethod === 'customer' ? 'email' : 'text'}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
            placeholder={
              loginMethod === 'admin' ? 'admin / kasir' :
              loginMethod === 'customer' ? 'customer@email.com' :
              'username atau email'
            }
            disabled={isLoading}
            autoComplete="username"
          />
        </div>
        {loginMethod === 'admin' && (
          <p className="text-xs text-gray-400 mt-1">
            Masukkan username untuk admin atau kasir
          </p>
        )}
        {loginMethod === 'customer' && (
          <p className="text-xs text-gray-400 mt-1">
            Masukkan alamat email yang terdaftar
          </p>
        )}
      </div>

      {/* Password Field */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiLock className="text-gray-400" />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
            placeholder="••••••••"
            disabled={isLoading}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            {showPassword ? (
              <FiEyeOff className="text-gray-400 hover:text-gray-600" />
            ) : (
              <FiEye className="text-gray-400 hover:text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {/* Options */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input 
            type="checkbox" 
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="rounded text-terracotta-600 focus:ring-terracotta-500" 
          />
          <span className="text-sm text-gray-600">Ingat saya</span>
        </label>
        <Link to="/forgot-password" className="text-sm text-terracotta-600 hover:text-terracotta-700">
          Lupa password?
        </Link>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || apiStatus === 'disconnected'}
        className="w-full bg-terracotta-600 hover:bg-terracotta-700 text-white py-3 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium shadow-lg"
      >
        {isLoading ? (
          <>
            <FiLoader className="w-5 h-5 animate-spin" />
            <span>Memproses...</span>
          </>
        ) : (
          <>
            <FiLogIn className="w-5 h-5" />
            <span>Masuk</span>
          </>
        )}
      </button>
    </form>
  );

  // ==========================================
  // RENDER REGISTER FORM
  // ==========================================
  const renderRegisterForm = () => (
    <form onSubmit={handleRegisterSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nama Lengkap
        </label>
        <input
          type="text"
          value={registerData.name}
          onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
          placeholder="Masukkan nama lengkap"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Username
        </label>
        <input
          type="text"
          value={registerData.username}
          onChange={(e) => setRegisterData({ ...registerData, username: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
          placeholder="Masukkan username (opsional)"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Email
        </label>
        <input
          type="email"
          value={registerData.email}
          onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
          placeholder="Masukkan email"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Password
        </label>
        <input
          type="password"
          value={registerData.password}
          onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
          placeholder="Minimal 6 karakter"
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Konfirmasi Password
        </label>
        <input
          type="password"
          value={registerData.confirmPassword}
          onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-terracotta-500 focus:border-transparent transition-all"
          placeholder="Ulangi password"
          disabled={isLoading}
        />
      </div>

      <button
        type="submit"
        disabled={isLoading || apiStatus === 'disconnected'}
        className="w-full bg-terracotta-600 hover:bg-terracotta-700 text-white py-3 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium shadow-lg"
      >
        {isLoading ? (
          <>
            <FiLoader className="w-5 h-5 animate-spin" />
            <span>Memproses...</span>
          </>
        ) : (
          <>
            <FiCheckCircle className="w-5 h-5" />
            <span>Daftar</span>
          </>
        )}
      </button>
    </form>
  );

  // ==========================================
  // MAIN RENDER
  // ==========================================
  return (
    <div className="min-h-screen flex bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Left Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 sm:p-10">
          
          {/* API Status Warning */}
          {apiStatus === 'disconnected' && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2 text-red-600">
                <FiAlertCircle className="flex-shrink-0" />
                <span className="text-sm">Tidak terhubung ke server. Periksa koneksi backend di port 4000.</span>
              </div>
            </div>
          )}
          
          {/* API Status Connected */}
          {apiStatus === 'connected' && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-2 text-green-600">
                <FiServer className="flex-shrink-0" />
                <span className="text-sm">Terhubung ke server</span>
              </div>
            </div>
          )}
          
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-block p-3 bg-terracotta-100 rounded-full mb-4">
              <span className="text-3xl">🏺</span>
            </div>
            <h1 className="text-3xl font-serif font-bold text-terracotta-600">
              Toko Gerabah
            </h1>
            <p className="text-gray-500 mt-2 italic">
              Classic Pottery Since 2024
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex gap-2 mb-8 p-1 bg-gray-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === 'login' 
                  ? 'bg-white text-terracotta-600 shadow' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === 'register' 
                  ? 'bg-white text-terracotta-600 shadow' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Daftar
            </button>
          </div>

          {/* Welcome Message */}
          <div className="mb-6 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              {activeTab === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun Baru'}
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {activeTab === 'login' 
                ? 'Silakan masuk ke akun Anda' 
                : 'Daftar sekarang untuk berbelanja di Toko Gerabah'}
            </p>
          </div>

          {/* Form */}
          {activeTab === 'login' ? renderLoginForm() : renderRegisterForm()}

          {/* Divider for Customer Register */}
          {activeTab === 'register' && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('login')}
                  className="text-terracotta-600 hover:text-terracotta-700 font-medium"
                >
                  Masuk di sini
                </button>
              </p>
            </div>
          )}

          {/* Debug Info (Development Only) */}
          {import.meta.env.DEV && (
            <div className="mt-6 p-3 bg-gray-100 rounded-lg text-xs">
              <details>
                <summary className="cursor-pointer font-medium text-gray-600">
                  🔧 Debug Info
                </summary>
                <div className="mt-2 space-y-1 text-gray-500">
                  <p>🌐 API URL: {import.meta.env.VITE_API_URL || 'http://localhost:4000'}</p>
                  <p>🔌 API Status: {apiStatus || 'checking...'}</p>
                  <p>🎯 Active Tab: {activeTab}</p>
                  <p>🎯 Login Method: {loginMethod}</p>
                  <p>👤 Admin/Kasir Auth: {isAuthenticated ? `Logged In (${user?.role})` : 'Logged Out'}</p>
                  <p>🛍️ Customer Auth: {isCustomerAuthenticated ? `Logged In (${customer?.email})` : 'Logged Out'}</p>
                  <p>🔑 Has Token: {localStorage.getItem('accessToken') ? 'Yes' : 'No'}</p>
                  <p>🪪 Has Customer Token: {localStorage.getItem('customerToken') ? 'Yes' : 'No'}</p>
                </div>
              </details>
            </div>
          )}

          {/* Role Info Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-center text-sm text-gray-500">
              Login sebagai:
            </p>
            <div className="flex gap-3 justify-center mt-3">
              <div className="px-4 py-2 bg-terracotta-100 text-terracotta-700 rounded-lg text-sm font-medium">
                👑 Admin
              </div>
              <div className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">
                👤 Kasir
              </div>
              <div className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium">
                🛍️ Customer
              </div>
            </div>
            <div className="mt-4 text-center text-xs text-gray-400">
              <p>Demo Kasir: <code className="bg-gray-100 px-1 rounded">kasir</code> / <code className="bg-gray-100 px-1 rounded">kasir123</code></p>
              <p className="mt-1">Demo Admin: <code className="bg-gray-100 px-1 rounded">admin</code> / <code className="bg-gray-100 px-1 rounded">admin123</code></p>
              <p className="mt-1">Demo Customer: <code className="bg-gray-100 px-1 rounded">customer@email.com</code> / <code className="bg-gray-100 px-1 rounded">customer123</code></p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Hero Section */}
      <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-terracotta-600 to-terracotta-800 relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/2 translate-y-1/2"></div>
          <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>
        
        {/* Content */}
        <div className="relative h-full flex items-center justify-center p-12">
          <div className="max-w-md text-center">
            {/* Pottery Image */}
            <div className="mb-8 animate-float">
              <div className="w-72 h-72 mx-auto bg-white/10 backdrop-blur-sm rounded-2xl shadow-2xl flex items-center justify-center border-2 border-white/20">
                <span className="text-8xl opacity-50">🏺</span>
              </div>
            </div>
            
            {/* Quote */}
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20">
              <p className="text-white text-lg italic font-light">
                "Gerabah berkualitas, warisan budaya Nusantara"
              </p>
              <p className="text-white/70 text-sm mt-3">
                Temukan berbagai produk gerabah terbaik hanya di Toko Gerabah
              </p>
            </div>

            {/* Features */}
            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">50+</div>
                <div className="text-xs text-white/70">Produk</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">10+</div>
                <div className="text-xs text-white/70">Kasir</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">1000+</div>
                <div className="text-xs text-white/70">Transaksi</div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-8">
              <Link 
                to="/products" 
                className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm transition-colors"
              >
                Lihat Produk <FiArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Add animation style */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}