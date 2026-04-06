import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import { 
  FiUser, FiMail, FiCalendar, FiEdit2, FiSave, FiX,
  FiShoppingBag, FiClock, FiDollarSign 
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

export default function KasirProfile() {
  const { user: authUser, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTransactions: 0,
    todayTransactions: 0,
    totalRevenue: 0
  });
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: ''
  });

  useEffect(() => {
    fetchProfile();
    fetchStats();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      setProfile(response.data.user);
      setFormData({
        username: response.data.user.username,
        email: response.data.user.email || ''
      });
    } catch (error) {
      toast.error('Gagal memuat profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const response = await api.get(`/transactions?user_id=${authUser.id}`);
      const transactions = response.data.data || [];
      
      const todayTransactions = transactions.filter(t => 
        t.created_at?.startsWith(today)
      );

      setStats({
        totalTransactions: transactions.length,
        todayTransactions: todayTransactions.length,
        totalRevenue: transactions.reduce((sum, t) => sum + (t.total || 0), 0)
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.put('/users/profile', formData);
      setProfile(response.data.user);
      setUser(response.data.user);
      setIsEditing(false);
      toast.success('Profile berhasil diupdate');
    } catch (error) {
      toast.error('Gagal mengupdate profile');
    }
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Profile Kasir</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Transaksi</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalTransactions}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <FiShoppingBag className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Transaksi Hari Ini</p>
              <p className="text-2xl font-bold text-gray-800">{stats.todayTransactions}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <FiClock className="text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Pendapatan</p>
              <p className="text-2xl font-bold text-gray-800">{formatRupiah(stats.totalRevenue)}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <FiDollarSign className="text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-8 text-white">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <FiUser size={40} />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-semibold">{profile?.username}</h2>
              <p className="text-green-100 flex items-center gap-1 mt-1">
                <FiMail size={14} /> {profile?.email || 'Belum ada email'}
              </p>
              <div className="flex gap-2 mt-2">
                <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm">
                  👤 Kasir
                </span>
                <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm">
                  🟢 Aktif
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {!isEditing ? (
            // View Mode
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border-b border-gray-200 pb-4">
                  <p className="text-sm text-gray-500">Username</p>
                  <p className="font-medium text-gray-800">{profile?.username}</p>
                </div>
                
                <div className="border-b border-gray-200 pb-4">
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-gray-800">{profile?.email || '-'}</p>
                </div>
                
                <div className="border-b border-gray-200 pb-4">
                  <p className="text-sm text-gray-500">Role</p>
                  <p className="font-medium text-green-600">Kasir</p>
                </div>
                
                <div className="border-b border-gray-200 pb-4">
                  <p className="text-sm text-gray-500">Member Sejak</p>
                  <p className="font-medium text-gray-800">
                    {new Date(profile?.created_at || Date.now()).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  <FiEdit2 /> Edit Profile
                </button>
                
                <Link
                  to="/kasir/transactions"
                  className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200"
                >
                  <FiShoppingBag /> Riwayat Transaksi
                </Link>
              </div>
            </div>
          ) : (
            // Edit Mode
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                    placeholder="email@example.com"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                >
                  <FiSave /> Simpan
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex items-center gap-2 bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300"
                >
                  <FiX /> Batal
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Recent Transactions Link */}
      {stats.totalTransactions > 0 && (
        <div className="mt-6 bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold text-gray-800 mb-4">Transaksi Terbaru</h3>
          <Link 
            to="/kasir/transactions"
            className="text-green-600 hover:underline text-sm flex items-center gap-1"
          >
            Lihat semua transaksi →
          </Link>
        </div>
      )}
    </div>
  );
}