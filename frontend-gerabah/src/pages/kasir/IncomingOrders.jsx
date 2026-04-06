// src/pages/kasir/IncomingOrders.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { 
  FiPackage, FiClock, FiCheckCircle, FiXCircle, 
  FiEye, FiArrowLeft, FiRefreshCw, FiUser,
  FiDollarSign, FiShoppingBag, FiPrinter, FiMapPin, FiPhone,
  FiAlertCircle
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useReactToPrint } from 'react-to-print';
import Receipt from '../../components/common/Receipt';
import { useAuth } from '../../contexts/AuthContext';

export default function IncomingOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, processing
  const { user } = useAuth();
  const navigate = useNavigate();
  const receiptRef = useRef();

  useEffect(() => {
    fetchIncomingOrders();
    const interval = setInterval(fetchIncomingOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchIncomingOrders = async () => {
    try {
      setError(null);
      const response = await api.get('/transactions/incoming');
      setOrders(response.data.data || []);
    } catch (error) {
      console.error('Error fetching incoming orders:', error);
      setError(error.response?.data?.message || 'Gagal memuat orderan masuk');
      toast.error('Gagal memuat orderan masuk');
    } finally {
      setLoading(false);
    }
  };

  const handleProcessOrder = async (orderId) => {
    setProcessing(prev => ({ ...prev, [orderId]: true }));
    try {
      await api.put(`/transactions/${orderId}/process`);
      toast.success('✅ Pesanan sedang diproses');
      fetchIncomingOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal memproses pesanan');
    } finally {
      setProcessing(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handleCompleteOrder = async (orderId) => {
    setProcessing(prev => ({ ...prev, [orderId]: true }));
    try {
      await api.put(`/transactions/${orderId}/complete`);
      toast.success('✅ Pesanan selesai');
      
      // Tampilkan struk
      const order = orders.find(o => o.id === orderId);
      setSelectedOrder(order);
      setShowReceipt(true);
      
      fetchIncomingOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal menyelesaikan pesanan');
    } finally {
      setProcessing(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handleCancelOrder = async (orderId) => {
    const reason = window.prompt('Alasan pembatalan:');
    if (reason === null) return;
    
    setProcessing(prev => ({ ...prev, [orderId]: true }));
    try {
      await api.put(`/transactions/${orderId}/cancel`, { reason });
      toast.success('❌ Pesanan dibatalkan');
      fetchIncomingOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Gagal membatalkan pesanan');
    } finally {
      setProcessing(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handlePrint = useReactToPrint({
    content: () => receiptRef.current,
    documentTitle: `Struk-${selectedOrder?.id}`,
    onAfterPrint: () => setShowReceipt(false)
  });

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMinutes = Math.floor((now - date) / 60000);
    
    if (diffMinutes < 1) return 'Baru saja';
    if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} jam lalu`;
    return `${Math.floor(diffMinutes / 1440)} hari lalu`;
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'pending') return order.status === 'pending';
    if (filter === 'processing') return order.status === 'processing';
    return true;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <FiAlertCircle size={64} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-800 mb-2">{error}</h2>
        <p className="text-gray-500 mb-4">Silakan cek koneksi atau hubungi admin</p>
        <button
          onClick={fetchIncomingOrders}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/kasir/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <FiArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Orderan Masuk</h1>
        </div>
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">Semua</option>
            <option value="pending">Menunggu</option>
            <option value="processing">Diproses</option>
          </select>
          <button
            onClick={fetchIncomingOrders}
            className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
            title="Refresh"
          >
            <FiRefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Antrian</p>
              <p className="text-2xl font-bold text-gray-800">{orders.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <FiPackage className="text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Menunggu</p>
              <p className="text-2xl font-bold text-yellow-600">
                {orders.filter(o => o.status === 'pending').length}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <FiClock className="text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Diproses</p>
              <p className="text-2xl font-bold text-blue-600">
                {orders.filter(o => o.status === 'processing').length}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <FiShoppingBag className="text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length > 0 ? (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className={`bg-white rounded-lg shadow-sm p-6 transition-all hover:shadow-md ${
                order.status === 'pending' ? 'border-l-4 border-yellow-500' :
                order.status === 'processing' ? 'border-l-4 border-blue-500' : ''
              }`}
            >
              <div className="flex flex-col lg:flex-row justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-lg font-bold text-gray-800">
                      Pesanan #{order.id}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      order.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {order.status === 'pending' ? 'Menunggu' : 'Diproses'}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                    <div>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <FiUser size={14} /> Customer
                      </p>
                      <p className="font-medium">{order.customer_name || 'Umum'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Waktu</p>
                      <p className="font-medium">{getTimeAgo(order.created_at)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Item</p>
                      <p className="font-medium">{order.items?.length || 0} item</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="font-bold text-green-600">{formatRupiah(order.total)}</p>
                    </div>
                  </div>

                  {order.customer_phone && (
                    <p className="text-sm text-gray-600 mt-2 flex items-center gap-1">
                      <FiPhone size={14} /> {order.customer_phone}
                    </p>
                  )}

                  {order.notes && order.notes !== 'Tidak ada catatan' && (
                    <p className="text-sm text-gray-600 mt-2 flex items-start gap-1">
                      <span className="font-medium">Catatan:</span> {order.notes}
                    </p>
                  )}

                  {order.items && order.items.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm font-medium text-gray-700 mb-2">Detail Item:</p>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span>{item.product_name} x{item.quantity}</span>
                            <span className="font-medium">{formatRupiah(item.subtotal)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 min-w-[120px]">
                  <button
                    onClick={() => navigate(`/kasir/transactions/${order.id}`)}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <FiEye size={16} /> Detail
                  </button>
                  
                  {order.status === 'pending' && (
                    <button
                      onClick={() => handleProcessOrder(order.id)}
                      disabled={processing[order.id]}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300"
                    >
                      {processing[order.id] ? 'Memproses...' : 'Proses'}
                    </button>
                  )}
                  
                  {order.status === 'processing' && (
                    <button
                      onClick={() => handleCompleteOrder(order.id)}
                      disabled={processing[order.id]}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300"
                    >
                      <FiCheckCircle size={16} /> Selesaikan
                    </button>
                  )}
                  
                  {(order.status === 'pending' || order.status === 'processing') && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      disabled={processing[order.id]}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300"
                    >
                      <FiXCircle size={16} /> Batal
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <FiPackage size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {filter === 'all' ? 'Tidak Ada Orderan Masuk' : 
             filter === 'pending' ? 'Tidak Ada Orderan Menunggu' : 
             'Tidak Ada Orderan Diproses'}
          </h3>
          <p className="text-gray-500">
            Orderan dari customer akan muncul di sini secara real-time
          </p>
          {filter !== 'all' && (
            <button
              onClick={() => setFilter('all')}
              className="mt-4 text-green-600 hover:underline"
            >
              Tampilkan semua
            </button>
          )}
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Cetak Struk</h3>
            <div className="hidden">
              <Receipt
                ref={receiptRef}
                transaction={selectedOrder}
                customer={selectedOrder.customer_name}
                items={selectedOrder.items || []}
                total={selectedOrder.total}
                kasirName={user?.username}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handlePrint}
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
              >
                <FiPrinter className="inline mr-2" />
                Cetak Struk
              </button>
              <button
                onClick={() => setShowReceipt(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}