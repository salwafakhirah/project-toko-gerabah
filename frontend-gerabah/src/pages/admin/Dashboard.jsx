import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import { Link } from 'react-router-dom';
import { 
  FiPackage, FiUsers, FiShoppingCart, FiDollarSign, 
  FiTrendingUp, FiClock, FiBox, FiTag, FiAlertCircle,
  FiEye, FiCheckCircle, FiXCircle, FiCalendar, 
  FiArrowRight, FiDownload, FiRefreshCw, FiCreditCard,
  FiUser, FiLoader
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  
  // Data states
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalCustomers: 0,
    totalUsers: 0,
    totalTransactions: 0,
    todayTransactions: 0,
    todayRevenue: 0,
    pendingTransactions: 0,
    completedTransactions: 0,
    cancelledTransactions: 0,
    weeklyRevenue: 0,
    monthlyRevenue: 0,
    averageTransaction: 0,
    recentTransactions: []
  });
  
  // Chart data (CSS bar chart)
  const [dailySales, setDailySales] = useState([
    { day: 'Sen', sales: 0, transactions: 0 },
    { day: 'Sel', sales: 0, transactions: 0 },
    { day: 'Rab', sales: 0, transactions: 0 },
    { day: 'Kam', sales: 0, transactions: 0 },
    { day: 'Jum', sales: 0, transactions: 0 },
    { day: 'Sab', sales: 0, transactions: 0 },
    { day: 'Min', sales: 0, transactions: 0 }
  ]);
  
  const [paymentMethodStats, setPaymentMethodStats] = useState([
    { name: 'Cash', value: 0, color: '#10b981' },
    { name: 'QRIS', value: 0, color: '#3b82f6' },
    { name: 'Debit', value: 0, color: '#f59e0b' },
    { name: 'Transfer', value: 0, color: '#8b5cf6' }
  ]);
  
  const [topProducts, setTopProducts] = useState([]);
  const [topCashiers, setTopCashiers] = useState([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await fetchStats();
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Gagal memuat data dashboard');
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
    toast.success('Data dashboard berhasil diperbarui');
  };

  const fetchStats = async () => {
    try {
      // Fetch products - handle error gracefully
      let products = [];
      try {
        const productsRes = await api.get('/products');
        products = productsRes.data.data || productsRes.data || [];
      } catch (err) {
        console.warn('Failed to fetch products:', err);
        products = [];
      }

      // Fetch categories - handle error gracefully
      let categories = [];
      try {
        const categoriesRes = await api.get('/categories');
        categories = categoriesRes.data.data || categoriesRes.data || [];
      } catch (err) {
        console.warn('Failed to fetch categories:', err);
        categories = [];
      }

      // Fetch customers - handle error gracefully
      let customers = [];
      try {
        const customersRes = await api.get('/customers');
        customers = customersRes.data.data || customersRes.data || [];
      } catch (err) {
        console.warn('Failed to fetch customers:', err);
        customers = [];
      }

      // Fetch users - handle error gracefully (tanpa ID spesifik)
      let users = [];
      try {
        const usersRes = await api.get('/users');
        users = usersRes.data.data || usersRes.data || [];
      } catch (err) {
        console.warn('Failed to fetch users:', err);
        users = [];
      }

      // Fetch transactions - handle error gracefully
      let transactions = [];
      try {
        const transactionsRes = await api.get('/transactions');
        transactions = transactionsRes.data.data || transactionsRes.data || [];
      } catch (err) {
        console.warn('Failed to fetch transactions:', err);
        transactions = [];
      }

      // Calculate stats from actual data
      const today = new Date().toISOString().split('T')[0];
      
      const todayTransactions = transactions.filter(t => 
        t.created_at?.startsWith(today)
      );
      
      const completedTransactions = transactions.filter(t => t.status === 'completed');
      const pendingTransactions = transactions.filter(t => t.status === 'pending');
      const cancelledTransactions = transactions.filter(t => t.status === 'cancelled');
      
      const todayRevenue = todayTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
      const weeklyRevenue = calculateWeeklyRevenue(transactions);
      const monthlyRevenue = calculateMonthlyRevenue(transactions);
      const averageTransaction = completedTransactions.length > 0 
        ? completedTransactions.reduce((sum, t) => sum + (t.total || 0), 0) / completedTransactions.length 
        : 0;

      // Calculate daily sales from transactions
      const dailySalesData = calculateDailySales(transactions);
      setDailySales(dailySalesData);

      // Calculate payment method stats
      const paymentStats = calculatePaymentMethodStats(transactions);
      setPaymentMethodStats(paymentStats);

      // Calculate top products
      const topProductsData = calculateTopProducts(transactions);
      setTopProducts(topProductsData);

      // Calculate top cashiers
      const topCashiersData = calculateTopCashiers(transactions);
      setTopCashiers(topCashiersData);

      setStats({
        totalProducts: products.length,
        totalCategories: categories.length,
        totalCustomers: customers.length,
        totalUsers: users.length,
        totalTransactions: transactions.length,
        todayTransactions: todayTransactions.length,
        todayRevenue,
        pendingTransactions: pendingTransactions.length,
        completedTransactions: completedTransactions.length,
        cancelledTransactions: cancelledTransactions.length,
        weeklyRevenue,
        monthlyRevenue,
        averageTransaction,
        recentTransactions: transactions.slice(0, 5)
      });
      
    } catch (err) {
      console.error('Error fetching stats:', err);
      throw err;
    }
  };

  const calculateWeeklyRevenue = (transactions) => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyTransactions = transactions.filter(t => 
      t.status === 'completed' && new Date(t.created_at) >= weekAgo
    );
    return weeklyTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
  };

  const calculateMonthlyRevenue = (transactions) => {
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    const monthlyTransactions = transactions.filter(t => 
      t.status === 'completed' && new Date(t.created_at) >= monthAgo
    );
    return monthlyTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
  };

  const calculateDailySales = (transactions) => {
    const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    const today = new Date();
    const dailyData = days.map((day, index) => {
      // Calculate date for each day
      const date = new Date(today);
      const dayOffset = today.getDay() === 0 ? 6 : today.getDay() - 1;
      date.setDate(today.getDate() - (dayOffset - index));
      const dateStr = date.toISOString().split('T')[0];
      
      const dayTransactions = transactions.filter(t => 
        t.created_at?.startsWith(dateStr) && t.status === 'completed'
      );
      
      const sales = dayTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
      const count = dayTransactions.length;
      
      return { day, sales, transactions: count };
    });
    
    return dailyData;
  };

  const calculatePaymentMethodStats = (transactions) => {
    const completedTransactions = transactions.filter(t => t.status === 'completed');
    const total = completedTransactions.length;
    
    if (total === 0) {
      return [
        { name: 'Cash', value: 0, color: '#10b981' },
        { name: 'QRIS', value: 0, color: '#3b82f6' },
        { name: 'Debit', value: 0, color: '#f59e0b' },
        { name: 'Transfer', value: 0, color: '#8b5cf6' }
      ];
    }
    
    const methodCount = {};
    completedTransactions.forEach(t => {
      const method = t.payment_method || 'Cash';
      methodCount[method] = (methodCount[method] || 0) + 1;
    });
    
    return Object.entries(methodCount).map(([name, count]) => ({
      name,
      value: Math.round((count / total) * 100),
      color: getColorForPaymentMethod(name)
    }));
  };

  const getColorForPaymentMethod = (method) => {
    const colors = {
      'Cash': '#10b981',
      'QRIS': '#3b82f6',
      'Debit': '#f59e0b',
      'Credit': '#ef4444',
      'Transfer': '#8b5cf6'
    };
    return colors[method] || '#6b7280';
  };

  const calculateTopProducts = (transactions) => {
    const productSales = {};
    
    transactions.forEach(t => {
      if (t.items && Array.isArray(t.items)) {
        t.items.forEach(item => {
          const productName = item.product?.name || item.name;
          if (productName) {
            if (!productSales[productName]) {
              productSales[productName] = { sold: 0, revenue: 0 };
            }
            productSales[productName].sold += item.quantity || 0;
            productSales[productName].revenue += item.subtotal || (item.price * item.quantity) || 0;
          }
        });
      }
    });
    
    return Object.entries(productSales)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  const calculateTopCashiers = (transactions) => {
    const cashierStats = {};
    
    transactions.forEach(t => {
      const cashierName = t.user?.username || t.cashier || 'Unknown';
      if (cashierName && t.status === 'completed') {
        if (!cashierStats[cashierName]) {
          cashierStats[cashierName] = { transactions: 0, revenue: 0 };
        }
        cashierStats[cashierName].transactions += 1;
        cashierStats[cashierName].revenue += t.total || 0;
      }
    });
    
    return Object.entries(cashierStats)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  const handleViewTransaction = async (id) => {
    try {
      const response = await api.get(`/transactions/${id}`);
      setSelectedTransaction(response.data.data || response.data);
      setShowDetailModal(true);
    } catch (err) {
      console.error('Error fetching transaction detail:', err);
      toast.error('Gagal memuat detail transaksi');
    }
  };

  const updateTransactionStatus = async (id, newStatus) => {
    try {
      await api.patch(`/transactions/${id}`, { status: newStatus });
      toast.success(`Status transaksi diubah menjadi ${newStatus}`);
      fetchStats();
      if (showDetailModal) {
        handleViewTransaction(id);
      }
    } catch (err) {
      console.error('Error updating transaction status:', err);
      toast.error('Gagal mengubah status transaksi');
    }
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  const getStatusBadge = (status) => {
    const config = {
      completed: { bg: 'bg-green-100', text: 'text-green-700', icon: FiCheckCircle, label: 'Selesai' },
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: FiClock, label: 'Pending' },
      processing: { bg: 'bg-blue-100', text: 'text-blue-700', icon: FiLoader, label: 'Diproses' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-700', icon: FiXCircle, label: 'Dibatalkan' }
    };
    const c = config[status] || config.pending;
    const Icon = c.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
        <Icon size={12} />
        {c.label}
      </span>
    );
  };

  // Find max sales for chart scaling
  const maxSales = Math.max(...dailySales.map(d => d.sales), 1);

  const statCards = [
    {
      title: 'Total Produk',
      value: stats.totalProducts,
      icon: FiPackage,
      color: 'bg-blue-500',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      link: '/admin/products',
    },
    {
      title: 'Total Customer',
      value: stats.totalCustomers,
      icon: FiUsers,
      color: 'bg-purple-500',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      link: '/admin/customers',
    },
    {
      title: 'Total Transaksi',
      value: stats.totalTransactions,
      icon: FiShoppingCart,
      color: 'bg-orange-500',
      bg: 'bg-orange-50',
      text: 'text-orange-600',
      link: '/admin/transactions',
    },
    {
      title: 'Pendapatan Hari Ini',
      value: formatRupiah(stats.todayRevenue),
      icon: FiDollarSign,
      color: 'bg-green-500',
      bg: 'bg-green-50',
      text: 'text-green-600',
      link: '/admin/transactions?today',
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-500">Memuat data dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Gagal Memuat Data</h2>
        <p className="text-gray-500 mb-4">{error}</p>
        <button
          onClick={refreshData}
          className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-800">Dashboard Admin</h1>
          <p className="text-gray-500 mt-1">
            Selamat datang kembali, <span className="font-semibold text-purple-600">{user?.username || 'Admin'}</span>!
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={refreshData}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
          >
            <FiRefreshCw className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link
            to="/admin/reports"
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            <FiDownload />
            Export Laporan
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Link
            key={index}
            to={stat.link}
            className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <div className={`${stat.bg} p-3 rounded-xl group-hover:scale-110 transition-transform`}>
                <stat.icon className={`${stat.text} text-xl`} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-green-100 text-sm">Transaksi Selesai</p>
              <p className="text-3xl font-bold mt-2">{stats.completedTransactions}</p>
              <p className="text-green-100 text-sm mt-2">Total transaksi berhasil</p>
            </div>
            <FiCheckCircle className="text-4xl text-green-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-2xl p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-yellow-100 text-sm">Menunggu Diproses</p>
              <p className="text-3xl font-bold mt-2">{stats.pendingTransactions}</p>
              <p className="text-yellow-100 text-sm mt-2">Perlu segera diproses</p>
            </div>
            <FiClock className="text-4xl text-yellow-200" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-red-100 text-sm">Transaksi Dibatalkan</p>
              <p className="text-3xl font-bold mt-2">{stats.cancelledTransactions}</p>
              <p className="text-red-100 text-sm mt-2">Perlu evaluasi</p>
            </div>
            <FiXCircle className="text-4xl text-red-200" />
          </div>
        </div>
      </div>

      {/* Daily Sales Chart - CSS Bar Chart */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-gray-800">Penjualan Harian</h3>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <FiCalendar size={14} />
            <span>7 Hari Terakhir</span>
          </div>
        </div>
        <div className="space-y-3">
          {dailySales.map((item, idx) => (
            <div key={idx}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">{item.day}</span>
                <span className="text-gray-600">{formatRupiah(item.sales)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-purple-600 rounded-full h-2 transition-all duration-500"
                  style={{ width: `${(item.sales / maxSales) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Methods & Revenue Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Metode Pembayaran</h3>
          <div className="space-y-4">
            {paymentMethodStats.map((method, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{method.name}</span>
                  <span className="text-gray-600">{method.value}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div 
                    className="rounded-full h-2 transition-all duration-500"
                    style={{ 
                      width: `${method.value}%`,
                      backgroundColor: method.color 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Ringkasan Pendapatan</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm text-gray-500">Pendapatan Mingguan</p>
                <p className="text-xl font-bold text-purple-600">{formatRupiah(stats.weeklyRevenue)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Pendapatan Bulanan</p>
                <p className="text-xl font-bold text-purple-600">{formatRupiah(stats.monthlyRevenue)}</p>
              </div>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm text-gray-500">Rata-rata Transaksi</p>
                <p className="text-xl font-bold text-purple-600">{formatRupiah(stats.averageTransaction)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Total Transaksi</p>
                <p className="text-xl font-bold text-purple-600">{stats.totalTransactions}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Products & Top Cashiers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Produk Terlaris</h3>
          {topProducts.length > 0 ? (
            <div className="space-y-4">
              {topProducts.map((product, idx) => {
                const maxSold = Math.max(...topProducts.map(p => p.sold), 1);
                return (
                  <div key={idx}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700">{product.name}</span>
                      <span className="text-gray-500">{product.sold} terjual</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-purple-600 rounded-full h-2 transition-all duration-500"
                        style={{ width: `${(product.sold / maxSold) * 100}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{formatRupiah(product.revenue)}</p>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">Belum ada data produk terjual</p>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Kinerja Kasir</h3>
          {topCashiers.length > 0 ? (
            <div className="space-y-3">
              {topCashiers.map((cashier, idx) => {
                const maxRevenue = Math.max(...topCashiers.map(c => c.revenue), 1);
                return (
                  <div key={idx} className="p-3 bg-gray-50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <FiUser className="text-purple-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{cashier.name}</p>
                          <p className="text-sm text-gray-500">{cashier.transactions} transaksi</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-purple-600">{formatRupiah(cashier.revenue)}</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="bg-purple-600 rounded-full h-1.5 transition-all duration-500"
                        style={{ width: `${(cashier.revenue / maxRevenue) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">Belum ada data kasir</p>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800">Transaksi Terbaru</h3>
          <Link to="/admin/transactions" className="text-purple-600 hover:text-purple-700 text-sm flex items-center gap-1">
            Lihat Semua <FiArrowRight />
          </Link>
        </div>
        
        {stats.recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">ID</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Tanggal</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Kasir</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Total</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Metode</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentTransactions.map((trx) => (
                  <tr key={trx.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="py-3 px-4 text-sm font-mono">#{trx.id}</td>
                    <td className="py-3 px-4 text-sm">{formatDate(trx.created_at)}</td>
                    <td className="py-3 px-4 text-sm">{trx.customer?.name || 'Walk-in'}</td>
                    <td className="py-3 px-4 text-sm">{trx.user?.username || trx.cashier || '-'}</td>
                    <td className="py-3 px-4 font-semibold text-purple-600">{formatRupiah(trx.total)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-sm">
                        <FiCreditCard className="text-gray-400" size={12} />
                        {trx.payment_method || 'Cash'}
                      </div>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(trx.status)}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleViewTransaction(trx.id)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                        title="Lihat Detail"
                      >
                        <FiEye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-500">Belum ada transaksi</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          to="/admin/products/new"
          className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl p-6 hover:from-purple-600 hover:to-purple-700 transition-all transform hover:scale-105 text-center"
        >
          <div className="text-3xl mb-3">➕</div>
          <div className="font-semibold">Tambah Produk</div>
        </Link>

        <Link
          to="/admin/transactions"
          className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl p-6 hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-105 text-center"
        >
          <div className="text-3xl mb-3">📋</div>
          <div className="font-semibold">Semua Transaksi</div>
        </Link>

        <Link
          to="/admin/reports"
          className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl p-6 hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-105 text-center"
        >
          <div className="text-3xl mb-3">📊</div>
          <div className="font-semibold">Laporan</div>
        </Link>

        <Link
          to="/admin/users/new"
          className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-6 hover:from-orange-600 hover:to-orange-700 transition-all transform hover:scale-105 text-center"
        >
          <div className="text-3xl mb-3">👥</div>
          <div className="font-semibold">Tambah Kasir</div>
        </Link>
      </div>

      {/* Transaction Detail Modal */}
      {showDetailModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                Detail Transaksi #{selectedTransaction.id}
              </h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Tanggal</p>
                  <p className="font-medium">{formatDate(selectedTransaction.created_at)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Kasir</p>
                  <p className="font-medium">{selectedTransaction.user?.username || selectedTransaction.cashier || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Customer</p>
                  <p className="font-medium">{selectedTransaction.customer?.name || 'Walk-in Customer'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Metode Pembayaran</p>
                  <p className="font-medium">{selectedTransaction.payment_method || 'Cash'}</p>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Item yang Dibeli</h4>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-2 px-3 text-sm">Produk</th>
                        <th className="text-left py-2 px-3 text-sm">Qty</th>
                        <th className="text-left py-2 px-3 text-sm">Harga</th>
                        <th className="text-left py-2 px-3 text-sm">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedTransaction.items?.map((item, idx) => (
                        <tr key={idx} className="border-b border-gray-100">
                          <td className="py-2 px-3">{item.product?.name || item.name}</td>
                          <td className="py-2 px-3">{item.quantity}</td>
                          <td className="py-2 px-3">{formatRupiah(item.price)}</td>
                          <td className="py-2 px-3">{formatRupiah(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-gray-50">
                        <td colSpan="3" className="py-3 px-3 text-right font-semibold">Total:</td>
                        <td className="py-3 px-3 font-bold text-purple-600">{formatRupiah(selectedTransaction.total)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
              
              {selectedTransaction.status === 'pending' && (
                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                  <button
                    onClick={() => updateTransactionStatus(selectedTransaction.id, 'completed')}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <FiCheckCircle />
                    Konfirmasi Selesai
                  </button>
                  <button
                    onClick={() => updateTransactionStatus(selectedTransaction.id, 'cancelled')}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    <FiXCircle />
                    Batalkan Transaksi
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}