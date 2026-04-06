import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCustomer } from '../../contexts/CustomerContext';
import api from '../../api/axios';
import { 
  FiArrowLeft, FiPackage, FiClock, FiCheckCircle, 
  FiXCircle, FiDollarSign, FiUser, FiPhone, FiMapPin,
  FiPrinter 
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function CustomerOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customer } = useCustomer();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetail();
  }, [id]);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/transactions/${id}`);
      setOrder(response.data.data);
    } catch (error) {
      console.error('Error fetching order:', error);
      toast.error('Gagal memuat detail pesanan');
      navigate('/customer/orders');
    } finally {
      setLoading(false);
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
        label: 'Menunggu Konfirmasi',
        color: 'bg-yellow-100 text-yellow-700',
        icon: FiClock,
        description: 'Pesanan Anda sedang menunggu diproses oleh kasir'
      },
      'processing': {
        label: 'Sedang Diproses',
        color: 'bg-blue-100 text-blue-700',
        icon: FiPackage,
        description: 'Pesanan Anda sedang diproses oleh kasir'
      },
      'completed': {
        label: 'Selesai',
        color: 'bg-green-100 text-green-700',
        icon: FiCheckCircle,
        description: 'Pesanan Anda telah selesai'
      },
      'cancelled': {
        label: 'Dibatalkan',
        color: 'bg-red-100 text-red-700',
        icon: FiXCircle,
        description: 'Pesanan Anda telah dibatalkan'
      }
    };
    return statusMap[status] || statusMap['pending'];
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Pesanan tidak ditemukan</p>
        <Link to="/customer/orders" className="text-orange-600 hover:underline mt-4 block">
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const status = getStatusBadge(order.status);
  const StatusIcon = status.icon;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/customer/orders')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          Detail Pesanan #{order.id}
        </h1>
        <button
          onClick={handlePrint}
          className="ml-auto p-2 hover:bg-gray-100 rounded-lg"
          title="Cetak Struk"
        >
          <FiPrinter size={20} />
        </button>
      </div>

      {/* Status Card */}
      <div className={`${status.color} rounded-lg p-6 mb-6 flex items-start gap-4`}>
        <StatusIcon size={32} />
        <div>
          <h2 className="font-semibold text-lg">{status.label}</h2>
          <p className="mt-1">{status.description}</p>
          <p className="text-sm mt-2 opacity-75">
            {new Date(order.created_at).toLocaleString('id-ID', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column - Order Items */}
        <div className="md:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FiPackage /> Detail Produk
            </h2>
            <div className="space-y-4">
              {order.items?.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.product_name}</p>
                    <p className="text-sm text-gray-500">
                      {item.quantity} x {formatRupiah(item.price)}
                    </p>
                  </div>
                  <p className="font-medium text-orange-600">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between font-bold">
              <span>Total</span>
              <span className="text-orange-600">{formatRupiah(order.total)}</span>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Riwayat Pesanan</h2>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div className="w-0.5 h-12 bg-gray-300"></div>
                </div>
                <div>
                  <p className="font-medium">Pesanan Dibuat</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              {order.processed_at && (
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div className="w-0.5 h-12 bg-gray-300"></div>
                  </div>
                  <div>
                    <p className="font-medium">Diproses Kasir</p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.processed_at).toLocaleString('id-ID')}
                    </p>
                    <p className="text-sm text-gray-500">
                      Kasir: {order.kasir_name || '-'}
                    </p>
                  </div>
                </div>
              )}

              {order.status === 'completed' && (
                <div className="flex gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Pesanan Selesai</p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.updated_at || order.created_at).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              )}

              {order.status === 'cancelled' && (
                <div className="flex gap-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Pesanan Dibatalkan</p>
                    <p className="text-sm text-gray-500">
                      {order.notes || 'Tidak ada alasan'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Customer Info & Payment */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FiUser /> Informasi Customer
            </h2>
            <div className="space-y-3">
              <p className="text-gray-700">
                {order.customer_name || customer?.name || 'Umum'}
              </p>
              {order.customer_phone && (
                <p className="text-sm text-gray-600 flex items-center gap-2">
                  <FiPhone size={14} />
                  {order.customer_phone}
                </p>
              )}
              {order.customer_address && (
                <p className="text-sm text-gray-600 flex items-start gap-2">
                  <FiMapPin size={14} className="mt-1" />
                  {order.customer_address}
                </p>
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FiDollarSign /> Pembayaran
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatRupiah(order.total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Metode Pembayaran</span>
                <span className="font-medium capitalize">{order.payment_method || 'Cash'}</span>
              </div>
              {order.notes && (
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-sm text-gray-500">Catatan:</p>
                  <p className="text-gray-700">{order.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {(order.status === 'pending' || order.status === 'processing') && (
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-sm text-yellow-700 mb-3">
                Pesanan sedang diproses. Anda akan mendapatkan notifikasi jika status berubah.
              </p>
              <button
                onClick={() => navigate('/customer/products')}
                className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700"
              >
                Belanja Lagi
              </button>
            </div>
          )}

          {order.status === 'completed' && (
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-green-700 mb-3">
                Terima kasih telah berbelanja di Toko Gerabah!
              </p>
              <button
                onClick={() => navigate('/customer/products')}
                className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700"
              >
                Belanja Lagi
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Back to Orders Link */}
      <div className="mt-6 text-center">
        <Link
          to="/customer/orders"
          className="text-orange-600 hover:underline inline-flex items-center gap-2"
        >
          <FiArrowLeft size={16} />
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    </div>
  );
}