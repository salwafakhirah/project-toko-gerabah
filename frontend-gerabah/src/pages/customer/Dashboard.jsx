import { useState, useEffect } from 'react';
import { useCustomer } from '../../contexts/CustomerContext';
import api from '../../api/axios';
import { Link } from 'react-router-dom';
import { 
  FiPackage, FiShoppingCart, FiClock, FiCheckCircle,
  FiXCircle, FiTruck, FiHome, FiHeart, FiStar,
  FiTrendingUp, FiCalendar, FiDollarSign, FiUser
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function CustomerDashboard() {
  const { customer, cartCount } = useCustomer();
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    totalSpent: 0,
    wishlistCount: 0,
    recentOrders: []
  });
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (customer) {
      fetchDashboardData();
      fetchRecommendedProducts();
    }
  }, [customer]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Ambil riwayat pesanan customer
      const ordersRes = await api.get(`/transactions?customer_id=${customer.id}`);
      const orders = ordersRes.data.data || [];
      
      // Hitung statistik
      const pending = orders.filter(o => o.status === 'pending').length;
      const completed = orders.filter(o => o.status === 'completed').length;
      const cancelled = orders.filter(o => o.status === 'cancelled').length;
      const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);

      setStats({
        totalOrders: orders.length,
        pendingOrders: pending,
        completedOrders: completed,
        cancelledOrders: cancelled,
        totalSpent,
        wishlistCount: 0, // Nanti bisa ditambah fitur wishlist
        recentOrders: orders.slice(0, 5)
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendedProducts = async () => {
    try {
      // Ambil produk random untuk rekomendasi
      const productsRes = await api.get('/products');
      const allProducts = productsRes.data.data || [];
      
      // Acak produk
      const shuffled = allProducts.sort(() => 0.5 - Math.random());
      setRecommendedProducts(shuffled.slice(0, 4));
      
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    }
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': { 
        label: 'Menunggu', 
        color: 'bg-yellow-100 text-yellow-700',
        icon: FiClock
      },
      'processing': { 
        label: 'Diproses', 
        color: 'bg-blue-100 text-blue-700',
        icon: FiPackage
      },
      'completed': { 
        label: 'Selesai', 
        color: 'bg-green-100 text-green-700',
        icon: FiCheckCircle
      },
      'cancelled': { 
        label: 'Dibatalkan', 
        color: 'bg-red-100 text-red-700',
        icon: FiXCircle
      },
      'shipped': { 
        label: 'Dikirim', 
        color: 'bg-purple-100 text-purple-700',
        icon: FiTruck
      }
    };
    return statusMap[status] || statusMap.pending;
  };

  if (!customer) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">👤</div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Silakan Login</h2>
        <p className="text-gray-500 mb-6">Anda perlu login untuk melihat dashboard</p>
        <Link
          to="/login"
          className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700"
        >
          Login Sekarang
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-800">
            Halo, {customer.username}!
          </h1>
          <p className="text-gray-500 mt-1">
            Selamat datang kembali di dashboard customer Anda
          </p>
        </div>
        <div className="flex gap-3">
          <span className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-medium flex items-center gap-2">
            <FiUser size={16} /> Customer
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
        {/* Total Orders */}
        <Link to="/customer/orders" className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Pesanan</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalOrders}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-xl group-hover:scale-110 transition-transform">
              <FiPackage className="text-blue-600 text-xl" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <FiTrendingUp className="mr-1" />
            <span>Lihat semua pesanan →</span>
          </div>
        </Link>

        {/* Pending Orders */}
        <Link to="/customer/orders?status=pending" className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Pesanan Menunggu</p>
              <p className="text-2xl font-bold text-gray-800">{stats.pendingOrders}</p>
            </div>
            <div className="bg-yellow-50 p-3 rounded-xl group-hover:scale-110 transition-transform">
              <FiClock className="text-yellow-600 text-xl" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <span>Menunggu diproses →</span>
          </div>
        </Link>

        {/* Completed Orders */}
        <Link to="/customer/orders?status=completed" className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Pesanan Selesai</p>
              <p className="text-2xl font-bold text-gray-800">{stats.completedOrders}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-xl group-hover:scale-110 transition-transform">
              <FiCheckCircle className="text-green-600 text-xl" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <span>Riwayat belanja →</span>
          </div>
        </Link>

        {/* Total Spent */}
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Total Belanja</p>
              <p className="text-2xl font-bold text-gray-800">{formatRupiah(stats.totalSpent)}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-xl group-hover:scale-110 transition-transform">
              <FiDollarSign className="text-purple-600 text-xl" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <FiCalendar className="mr-1" />
            <span>Sejak bergabung</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/products"
          className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-6 hover:from-orange-600 hover:to-orange-700 transition-all transform hover:scale-105"
        >
          <div className="text-3xl mb-3">🛍️</div>
          <div className="font-semibold">Belanja Sekarang</div>
          <p className="text-sm text-white/80 mt-1">Temukan produk terbaru</p>
        </Link>

        <Link
          to="/customer/cart"
          className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-105 relative"
        >
          <div className="text-3xl mb-3">🛒</div>
          <div className="font-semibold">Keranjang Belanja</div>
          <p className="text-sm text-white/80 mt-1">
            {cartCount > 0 ? `${cartCount} item` : 'Belum ada item'}
          </p>
          {cartCount > 0 && (
            <span className="absolute top-4 right-4 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </Link>

        <Link
          to="/customer/wishlist"
          className="bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-2xl p-6 hover:from-pink-600 hover:to-pink-700 transition-all transform hover:scale-105"
        >
          <div className="text-3xl mb-3">❤️</div>
          <div className="font-semibold">Wishlist</div>
          <p className="text-sm text-white/80 mt-1">{stats.wishlistCount} item favorit</p>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-serif font-semibold text-gray-800">Pesanan Terbaru</h2>
          <Link to="/customer/orders" className="text-orange-600 hover:text-orange-700 text-sm font-medium">
            Lihat Semua →
          </Link>
        </div>

        {stats.recentOrders.length > 0 ? (
          <div className="space-y-4">
            {stats.recentOrders.map((order) => {
              const status = getStatusBadge(order.status);
              const StatusIcon = status.icon;
              
              return (
                <Link
                  key={order.id}
                  to={`/customer/orders/${order.id}`}
                  className="block p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${status.color}`}>
                        <StatusIcon size={20} />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">Pesanan #{order.id}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(order.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-bold text-orange-600">{formatRupiah(order.total)}</p>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <FiPackage size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Belum ada pesanan</p>
            <Link to="/products" className="text-orange-600 hover:underline text-sm mt-2 inline-block">
              Mulai belanja sekarang →
            </Link>
          </div>
        )}
      </div>

      {/* Recommended Products */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-xl font-serif font-semibold text-gray-800 mb-6">Rekomendasi untuk Anda</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {recommendedProducts.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="group"
            >
              <div className="aspect-square bg-gray-100 rounded-lg mb-2 flex items-center justify-center group-hover:scale-105 transition-transform">
                <span className="text-4xl">🏺</span>
              </div>
              <h3 className="font-medium text-gray-800 text-sm">{product.name}</h3>
              <p className="text-orange-600 font-bold text-sm mt-1">
                {formatRupiah(product.price)}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Informasi Member */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-full">
            <FiStar size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-lg">Member {customer.username}</h3>
            <p className="text-orange-100 text-sm">
              Email: {customer.email} | Member sejak{' '}
              {new Date(customer.created_at || Date.now()).toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long'
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}