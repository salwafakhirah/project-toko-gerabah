import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import { Link } from 'react-router-dom';
import { 
  FiShoppingCart, FiPackage, FiDollarSign, FiClock, 
  FiTrendingUp, FiUser, FiCalendar, FiCheckCircle,
  FiXCircle, FiAlertCircle, FiPlusCircle, FiList
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function KasirDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayTransactions: 0,
    todayRevenue: 0,
    totalProducts: 0,
    pendingTransactions: 0,
    completedTransactions: 0,
    averageTransaction: 0,
    recentTransactions: []
  });
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    fetchDashboardData();
    setGreeting(getGreeting());
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      const today = new Date().toISOString().split('T')[0];
      
      // Ambil transaksi kasir ini
      const [transactionsRes, productsRes] = await Promise.all([
        api.get(`/transactions?user_id=${user?.id}`).catch(() => ({ data: { data: [] } })),
        api.get('/products').catch(() => ({ data: { data: [] } }))
      ]);

      const transactions = transactionsRes.data.data || [];
      const products = productsRes.data.data || [];

      // Filter transaksi hari ini
      const todayTransactions = transactions.filter(t => 
        t.created_at?.startsWith(today)
      );

      const todayRevenue = todayTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
      
      const pending = transactions.filter(t => t.status === 'pending').length;
      const completed = transactions.filter(t => t.status === 'completed').length;

      setStats({
        todayTransactions: todayTransactions.length,
        todayRevenue: todayRevenue,
        totalProducts: products.length,
        pendingTransactions: pending,
        completedTransactions: completed,
        averageTransaction: todayTransactions.length > 0 
          ? todayRevenue / todayTransactions.length 
          : 0,
        recentTransactions: transactions.slice(0, 5)
      });
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header dengan Greeting */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-800">
            {greeting}, {user?.username}!
          </h1>
          <p className="text-gray-500 mt-1">
            Siap melayani pelanggan hari ini
          </p>
        </div>
        <div className="flex gap-3">
          <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-2">
            <FiUser size={16} /> Kasir
          </span>
          <span className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">
            {new Date().toLocaleDateString('id-ID', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Transaksi Hari Ini */}
        <Link to="/kasir/transactions?today=true" className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Transaksi Hari Ini</p>
              <p className="text-2xl font-bold text-gray-800">{stats.todayTransactions}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-xl group-hover:scale-110 transition-transform">
              <FiShoppingCart className="text-blue-600 text-xl" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <FiTrendingUp className="mr-1" />
            <span>Lihat detail →</span>
          </div>
        </Link>

        {/* Pendapatan Hari Ini */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Pendapatan Hari Ini</p>
              <p className="text-2xl font-bold text-gray-800">{formatRupiah(stats.todayRevenue)}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-xl group-hover:scale-110 transition-transform">
              <FiDollarSign className="text-green-600 text-xl" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <FiClock className="mr-1" />
            <span>Update real-time</span>
          </div>
        </div>

        {/* Transaksi Pending */}
        <Link to="/kasir/transactions?status=pending" className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Menunggu Diproses</p>
              <p className="text-2xl font-bold text-gray-800">{stats.pendingTransactions}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-xl group-hover:scale-110 transition-transform">
              <FiAlertCircle className="text-yellow-600 text-xl" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <span>Perlu diproses →</span>
          </div>
        </Link>

        {/* Rata-rata Transaksi */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Rata-rata Transaksi</p>
              <p className="text-2xl font-bold text-gray-800">{formatRupiah(stats.averageTransaction)}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-xl group-hover:scale-110 transition-transform">
              <FiTrendingUp className="text-purple-600 text-xl" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <FiPackage className="mr-1" />
            <span>Per transaksi</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/kasir/transactions/new"
          className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl p-8 hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-105 text-center"
        >
          <FiPlusCircle size={48} className="mx-auto mb-4" />
          <h3 className="text-2xl font-serif font-semibold mb-2">Transaksi Baru</h3>
          <p className="text-green-100">Klik untuk memulai transaksi</p>
        </Link>

        <Link
          to="/kasir/products"
          className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-8 hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-105 text-center"
        >
          <FiPackage size={48} className="mx-auto mb-4" />
          <h3 className="text-2xl font-serif font-semibold mb-2">Lihat Produk</h3>
          <p className="text-blue-100">Cek stok dan harga</p>
        </Link>

        <Link
          to="/kasir/transactions"
          className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-8 hover:from-purple-600 hover:to-purple-700 transition-all transform hover:scale-105 text-center"
        >
          <FiList size={48} className="mx-auto mb-4" />
          <h3 className="text-2xl font-serif font-semibold mb-2">Riwayat Transaksi</h3>
          <p className="text-purple-100">Lihat transaksi sebelumnya</p>
        </Link>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-serif font-semibold text-gray-800">Transaksi Terbaru</h2>
          <Link to="/kasir/transactions" className="text-green-600 hover:text-green-700 text-sm font-medium">
            Lihat Semua →
          </Link>
        </div>

        {stats.recentTransactions.length > 0 ? (
          <div className="space-y-4">
            {stats.recentTransactions.map((trx) => (
              <Link
                key={trx.id}
                to={`/kasir/transactions/${trx.id}`}
                className="block p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${
                      trx.status === 'completed' ? 'bg-green-100' :
                      trx.status === 'pending' ? 'bg-yellow-100' :
                      trx.status === 'processing' ? 'bg-blue-100' :
                      'bg-gray-100'
                    }`}>
                      {trx.status === 'completed' && <FiCheckCircle className="text-green-600" size={20} />}
                      {trx.status === 'pending' && <FiClock className="text-yellow-600" size={20} />}
                      {trx.status === 'processing' && <FiPackage className="text-blue-600" size={20} />}
                      {trx.status === 'cancelled' && <FiXCircle className="text-red-600" size={20} />}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">#{trx.id}</p>
                      <p className="text-sm text-gray-500">
                        {trx.customer?.name || 'Umum'} •{' '}
                        {new Date(trx.created_at).toLocaleTimeString('id-ID')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-bold text-green-600">{formatRupiah(trx.total)}</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      trx.status === 'completed' ? 'bg-green-100 text-green-700' :
                      trx.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      trx.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                      trx.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {trx.status || 'pending'}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <FiShoppingCart size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Belum ada transaksi hari ini</p>
            <Link to="/kasir/transactions/new" className="text-green-600 hover:underline text-sm mt-2 inline-block">
              Buat transaksi pertama →
            </Link>
          </div>
        )}
      </div>

      {/* Info Produk */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-600 rounded-full">
              <FiPackage className="text-white" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Total Produk Tersedia</h3>
              <p className="text-3xl font-bold text-green-600 mt-2">{stats.totalProducts}</p>
              <p className="text-sm text-gray-500 mt-1">Siap untuk dijual</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-full">
              <FiCheckCircle className="text-white" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Transaksi Selesai</h3>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.completedTransactions}</p>
              <p className="text-sm text-gray-500 mt-1">Total transaksi sukses</p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Tips */}
      <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-800 mb-2">💡 Tips Kinerja</h3>
        <p className="text-gray-600 text-sm">
          {stats.pendingTransactions > 0 
            ? `Anda memiliki ${stats.pendingTransactions} transaksi yang perlu diproses. Segera proses untuk menghindari antrean.`
            : 'Tidak ada transaksi pending. Manfaatkan waktu untuk mengecek stok produk.'}
        </p>
      </div>
    </div>
  );
}