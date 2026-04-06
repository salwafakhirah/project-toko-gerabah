import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import { Link } from 'react-router-dom';
import { 
  FiSearch, FiFilter, FiCalendar, FiPrinter, 
  FiDownload, FiEye, FiCheckCircle, FiXCircle,
  FiRefreshCw, FiChevronLeft, FiChevronRight,
  FiPackage, FiUser, FiClock, FiDollarSign,
  FiCreditCard
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function AdminTransactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    startDate: '',
    endDate: '',
    paymentMethod: 'all'
  });
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    totalRevenue: 0,
    averageTransaction: 0,
    completedCount: 0,
    pendingCount: 0,
    cancelledCount: 0
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/transactions', {
        params: {
          ...filters,
          _sort: 'created_at',
          _order: 'desc'
        }
      });
      
      const transactionsData = response.data.data || [];
      setTransactions(transactionsData);
      
      // Calculate stats
      const totalRevenue = transactionsData.reduce((sum, t) => sum + (t.total || 0), 0);
      const completedCount = transactionsData.filter(t => t.status === 'completed').length;
      const pendingCount = transactionsData.filter(t => t.status === 'pending').length;
      const cancelledCount = transactionsData.filter(t => t.status === 'cancelled').length;
      
      setStats({
        total: transactionsData.length,
        totalRevenue,
        averageTransaction: transactionsData.length > 0 ? totalRevenue / transactionsData.length : 0,
        completedCount,
        pendingCount,
        cancelledCount
      });
      
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setError('Gagal memuat data transaksi');
      toast.error('Gagal memuat data transaksi');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const applyFilters = () => {
    fetchTransactions();
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      status: 'all',
      startDate: '',
      endDate: '',
      paymentMethod: 'all'
    });
    setCurrentPage(1);
    setTimeout(() => fetchTransactions(), 100);
  };

  const handleViewDetail = async (transactionId) => {
    try {
      const response = await api.get(`/transactions/${transactionId}`);
      setSelectedTransaction(response.data.data);
      setShowDetailModal(true);
    } catch (err) {
      console.error('Error fetching transaction detail:', err);
      toast.error('Gagal memuat detail transaksi');
    }
  };

  const updateTransactionStatus = async (transactionId, newStatus) => {
    try {
      await api.patch(`/transactions/${transactionId}`, { status: newStatus });
      toast.success(`Status transaksi berhasil diubah menjadi ${newStatus}`);
      fetchTransactions(); // Refresh data
      if (showDetailModal) {
        handleViewDetail(transactionId); // Refresh detail
      }
    } catch (err) {
      console.error('Error updating transaction status:', err);
      toast.error('Gagal mengubah status transaksi');
    }
  };

  const exportTransactions = async () => {
    try {
      toast.info('Mengekspor data...');
      const response = await api.get('/transactions/export', {
        params: filters,
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `transactions_${new Date().toISOString()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Data berhasil diekspor');
    } catch (err) {
      console.error('Error exporting transactions:', err);
      toast.error('Gagal mengekspor data');
    }
  };

  const printTransaction = (transaction) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Struk Transaksi #${transaction.id}</title>
          <style>
            body { font-family: monospace; padding: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .divider { border-top: 1px dashed #000; margin: 10px 0; }
            table { width: 100%; border-collapse: collapse; }
            th, td { text-align: left; padding: 5px; }
            .total { font-weight: bold; margin-top: 10px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Toko Gerabah</h2>
            <p>Classic Pottery Since 2024</p>
            <p>${new Date(transaction.created_at).toLocaleString()}</p>
            <p>Kasir: ${transaction.user?.username || '-'}</p>
            <p>Customer: ${transaction.customer?.name || 'Walk-in Customer'}</p>
          </div>
          <div class="divider"></div>
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>Qty</th>
                <th>Harga</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${transaction.items?.map(item => `
                <tr>
                  <td>${item.product?.name || item.name}</td>
                  <td>${item.quantity}</td>
                  <td>${formatRupiah(item.price)}</td>
                  <td>${formatRupiah(item.subtotal)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="divider"></div>
          <div class="total">
            <p>Total: ${formatRupiah(transaction.total)}</p>
            <p>Metode: ${transaction.payment_method}</p>
            <p>Status: ${transaction.status}</p>
          </div>
          <div class="footer">
            <p>Terima kasih telah berbelanja!</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { bg: 'bg-green-100', text: 'text-green-700', icon: FiCheckCircle, label: 'Selesai' },
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: FiClock, label: 'Pending' },
      processing: { bg: 'bg-blue-100', text: 'text-blue-700', icon: FiRefreshCw, label: 'Diproses' },
      cancelled: { bg: 'bg-red-100', text: 'text-red-700', icon: FiXCircle, label: 'Dibatalkan' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon size={12} />
        {config.label}
      </span>
    );
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentTransactions = transactions.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(transactions.length / itemsPerPage);

  if (loading && transactions.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif font-bold text-gray-800">Data Transaksi</h1>
          <p className="text-gray-500 mt-1">
            Pantau dan kelola semua transaksi toko
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={exportTransactions}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <FiDownload />
            Export Data
          </button>
          <button
            onClick={fetchTransactions}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            <FiRefreshCw />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Transaksi</p>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <FiShoppingCart className="text-purple-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Pendapatan</p>
              <p className="text-2xl font-bold text-green-600">{formatRupiah(stats.totalRevenue)}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <FiDollarSign className="text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Rata-rata Transaksi</p>
              <p className="text-2xl font-bold text-blue-600">{formatRupiah(stats.averageTransaction)}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <FiTrendingUp className="text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Selesai</p>
              <p className="text-2xl font-bold text-green-600">{stats.completedCount}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <FiCheckCircle className="text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pendingCount}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <FiClock className="text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiFilter className="text-gray-500" />
          <h2 className="font-semibold text-gray-800">Filter Transaksi</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cari</label>
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="ID, customer, kasir..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">Semua Status</option>
              <option value="completed">Selesai</option>
              <option value="pending">Pending</option>
              <option value="processing">Diproses</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Metode Bayar</label>
            <select
              value={filters.paymentMethod}
              onChange={(e) => handleFilterChange('paymentMethod', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">Semua Metode</option>
              <option value="cash">Cash</option>
              <option value="debit">Debit</option>
              <option value="credit">Credit</option>
              <option value="qris">QRIS</option>
              <option value="transfer">Transfer Bank</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dari Tanggal</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sampai Tanggal</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>
        
        <div className="flex gap-3 mt-4">
          <button
            onClick={applyFilters}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
          >
            Terapkan Filter
          </button>
          <button
            onClick={resetFilters}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">ID</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Tanggal</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Customer</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Kasir</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Total</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Metode</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentTransactions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12">
                    <div className="text-6xl mb-4">📭</div>
                    <p className="text-gray-500">Tidak ada data transaksi</p>
                  </td>
                </tr>
              ) : (
                currentTransactions.map((transaction) => (
                  <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm">#{transaction.id}</span>
                    </td>
                    <td className="py-3 px-4 text-sm">{formatDate(transaction.created_at)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <FiUser className="text-gray-400" size={14} />
                        <span className="text-sm">{transaction.customer?.name || 'Walk-in'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm">{transaction.user?.username || '-'}</td>
                    <td className="py-3 px-4 font-semibold text-purple-600">
                      {formatRupiah(transaction.total)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-sm">
                        <FiCreditCard className="text-gray-400" size={12} />
                        <span>{transaction.payment_method}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(transaction.status)}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewDetail(transaction.id)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                          title="Lihat Detail"
                        >
                          <FiEye size={18} />
                        </button>
                        <button
                          onClick={() => printTransaction(transaction)}
                          className="p-1 text-gray-600 hover:bg-gray-100 rounded transition"
                          title="Cetak Struk"
                        >
                          <FiPrinter size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center px-6 py-4 border-t border-gray-200">
            <div className="text-sm text-gray-500">
              Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, transactions.length)} dari {transactions.length} transaksi
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                <FiChevronLeft />
              </button>
              <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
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
              {/* Transaction Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Tanggal</p>
                  <p className="font-medium">{formatDate(selectedTransaction.created_at)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Kasir</p>
                  <p className="font-medium">{selectedTransaction.user?.username || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Customer</p>
                  <p className="font-medium">{selectedTransaction.customer?.name || 'Walk-in Customer'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Metode Pembayaran</p>
                  <p className="font-medium">{selectedTransaction.payment_method}</p>
                </div>
              </div>
              
              {/* Items Table */}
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
                        <td className="py-3 px-3 font-bold text-purple-600">
                          {formatRupiah(selectedTransaction.total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                <button
                  onClick={() => printTransaction(selectedTransaction)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  <FiPrinter />
                  Cetak Struk
                </button>
                {selectedTransaction.status === 'pending' && (
                  <>
                    <button
                      onClick={() => updateTransactionStatus(selectedTransaction.id, 'completed')}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <FiCheckCircle />
                      Mark as Completed
                    </button>
                    <button
                      onClick={() => updateTransactionStatus(selectedTransaction.id, 'cancelled')}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      <FiXCircle />
                      Cancel Transaction
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}