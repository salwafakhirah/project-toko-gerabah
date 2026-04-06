// src/pages/customer/Register.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCustomer } from '../../contexts/CustomerContext';
import { 
  FiUser, FiMail, FiLock, FiPhone, FiMapPin, 
  FiEye, FiEyeOff, FiCheckCircle, FiAlertCircle,
  FiArrowLeft, FiUserPlus
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function CustomerRegister() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const { register } = useCustomer();
  const navigate = useNavigate();

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // ==========================================
  // VALIDASI FORM
  // ==========================================
  const validateForm = () => {
    const newErrors = {};
    
    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = 'Username harus diisi';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username minimal 3 karakter';
    } else if (formData.username.length > 50) {
      newErrors.username = 'Username maksimal 50 karakter';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username hanya boleh berisi huruf, angka, dan underscore';
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email harus diisi';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Format email tidak valid';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password harus diisi';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
    } else if (formData.password.length > 100) {
      newErrors.password = 'Password maksimal 100 karakter';
    }
    
    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Konfirmasi password harus diisi';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Password tidak cocok';
    }
    
    // Phone validation (optional)
    if (formData.phone && !/^[0-9+\-\s]{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Format nomor telepon tidak valid';
    }
    
    // Terms validation
    if (!agreeTerms) {
      newErrors.agreeTerms = 'Anda harus menyetujui syarat dan ketentuan';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ==========================================
  // PASSWORD STRENGTH INDICATOR
  // ==========================================
  const getPasswordStrength = () => {
    const password = formData.password;
    if (!password) return { strength: 0, label: '', color: '', width: '0%' };
    
    let strength = 0;
    if (password.length >= 6) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    const strengthMap = {
      0: { label: 'Sangat Lemah', color: 'bg-red-500', text: 'text-red-600', width: '25%' },
      1: { label: 'Lemah', color: 'bg-orange-500', text: 'text-orange-600', width: '50%' },
      2: { label: 'Sedang', color: 'bg-yellow-500', text: 'text-yellow-600', width: '75%' },
      3: { label: 'Kuat', color: 'bg-green-500', text: 'text-green-600', width: '100%' },
      4: { label: 'Sangat Kuat', color: 'bg-green-600', text: 'text-green-700', width: '100%' }
    };
    
    return { 
      strength, 
      label: strengthMap[strength]?.label || '',
      color: strengthMap[strength]?.color || '',
      text: strengthMap[strength]?.text || '',
      width: strengthMap[strength]?.width || '0%'
    };
  };

  const passwordStrength = getPasswordStrength();

  // ==========================================
  // HANDLE FORM SUBMIT
  // ==========================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Harap periksa kembali form Anda');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      
      console.log('📤 Sending registration data:', registerData);
      
      const result = await register(registerData);
      
      if (result.success) {
        toast.success('Registrasi berhasil!');
        navigate('/customer/products');
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Terjadi kesalahan, silakan coba lagi');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          {/* Tombol Kembali */}
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-orange-600 mb-6 transition-colors"
          >
            <FiArrowLeft size={20} />
            <span>Kembali</span>
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-block p-4 bg-gradient-to-r from-orange-600 to-orange-700 rounded-2xl shadow-lg mb-4">
              <span className="text-5xl">🏺</span>
            </div>
            <h1 className="text-3xl font-serif font-bold text-gray-800 mb-2">
              Daftar Akun Baru
            </h1>
            <p className="text-gray-600">
              Bergabunglah dan nikmati berbagai keuntungan sebagai member
            </p>
          </div>

          {/* Card Form */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            {/* Header Card */}
            <div className="bg-gradient-to-r from-orange-600 to-orange-700 px-8 py-6">
              <div className="flex items-center gap-3">
                <FiUserPlus size={28} className="text-white" />
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Informasi Pribadi
                  </h2>
                  <p className="text-orange-100 text-sm">
                    Isi data diri Anda dengan lengkap
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                      errors.username ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Masukkan username"
                    disabled={loading}
                  />
                </div>
                {errors.username && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <FiAlertCircle size={12} /> {errors.username}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 ${
                      errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="email@example.com"
                    disabled={loading}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <FiAlertCircle size={12} /> {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 ${
                      errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Minimal 6 karakter"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <FiAlertCircle size={12} /> {errors.password}
                  </p>
                )}
                
                {/* Password Strength Indicator */}
                {formData.password && (
                  <div className="mt-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-gray-500">Kekuatan Password:</span>
                      <span className={`text-xs font-medium ${passwordStrength.text}`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`${passwordStrength.color} h-2 rounded-full transition-all duration-300`}
                        style={{ width: passwordStrength.width }}
                      ></div>
                    </div>
                    <ul className="mt-2 grid grid-cols-2 gap-1">
                      <li className={`text-xs flex items-center gap-1 ${formData.password.length >= 6 ? 'text-green-600' : 'text-gray-400'}`}>
                        <FiCheckCircle size={12} /> Minimal 6 karakter
                      </li>
                      <li className={`text-xs flex items-center gap-1 ${/[A-Z]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}>
                        <FiCheckCircle size={12} /> Huruf besar (A-Z)
                      </li>
                      <li className={`text-xs flex items-center gap-1 ${/[0-9]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}>
                        <FiCheckCircle size={12} /> Angka (0-9)
                      </li>
                      <li className={`text-xs flex items-center gap-1 ${/[^A-Za-z0-9]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}>
                        <FiCheckCircle size={12} /> Karakter khusus
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Konfirmasi Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 ${
                      errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Ulangi password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <FiAlertCircle size={12} /> {errors.confirmPassword}
                  </p>
                )}
                {formData.confirmPassword && formData.password === formData.confirmPassword && !errors.confirmPassword && (
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <FiCheckCircle size={12} /> Password cocok
                  </p>
                )}
              </div>

              {/* Phone (Optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nomor Telepon <span className="text-gray-400 text-xs">(Opsional)</span>
                </label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-orange-500 ${
                      errors.phone ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="081234567890"
                    disabled={loading}
                  />
                </div>
                {errors.phone && (
                  <p className="text-xs text-red-500 mt-1">{errors.phone}</p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  Nomor telepon akan digunakan untuk konfirmasi pesanan
                </p>
              </div>

              {/* Address (Optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alamat <span className="text-gray-400 text-xs">(Opsional)</span>
                </label>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-3 text-gray-400" />
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows="3"
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="Jl. Contoh No. 123, Kelurahan, Kecamatan, Kota, Provinsi, Kode Pos"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreeTerms}
                  onChange={(e) => {
                    setAgreeTerms(e.target.checked);
                    if (errors.agreeTerms) {
                      setErrors(prev => ({ ...prev, agreeTerms: '' }));
                    }
                  }}
                  className="mt-1 w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  Dengan mendaftar, saya menyetujui{' '}
                  <a href="#" className="text-orange-600 hover:underline">Syarat dan Ketentuan</a>
                  {' '}serta{' '}
                  <a href="#" className="text-orange-600 hover:underline">Kebijakan Privasi</a>
                  {' '}yang berlaku.
                </label>
              </div>
              {errors.agreeTerms && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <FiAlertCircle size={12} /> {errors.agreeTerms}
                </p>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-orange-600 to-orange-700 text-white py-3 rounded-xl hover:from-orange-700 hover:to-orange-800 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed font-medium text-lg shadow-lg"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Memproses...</span>
                  </div>
                ) : (
                  'Daftar Sekarang'
                )}
              </button>

              {/* Login Link */}
              <p className="text-center text-sm text-gray-600">
                Sudah punya akun?{' '}
                <Link to="/login" className="text-orange-600 hover:underline font-medium">
                  Login di sini
                </Link>
              </p>
            </form>
          </div>

          {/* Keuntungan Member */}
          <div className="mt-8 bg-white rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 text-center mb-4">
              Keuntungan Menjadi Member
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">💰</span>
                </div>
                <h4 className="font-medium text-gray-800">Poin Member</h4>
                <p className="text-sm text-gray-500">Dapatkan poin setiap transaksi</p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">🎁</span>
                </div>
                <h4 className="font-medium text-gray-800">Diskon Khusus</h4>
                <p className="text-sm text-gray-500">Promo eksklusif untuk member</p>
              </div>
              <div className="text-center p-4">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">🔔</span>
                </div>
                <h4 className="font-medium text-gray-800">Notifikasi</h4>
                <p className="text-sm text-gray-500">Info promo dan status pesanan</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-xs text-gray-400">
            <p>&copy; {new Date().getFullYear()} Toko Gerabah Nusantara. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
}