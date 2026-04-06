import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { 
  FiArrowLeft, FiUser, FiPhone, FiMapPin, 
  FiPackage, FiDollarSign, FiClock, FiCheck,
  FiX, FiPrinter, FiCalendar, FiInfo
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function AdminTransactionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransaction();
  }, [id]);

  const fetchTransaction = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/transactions/${id}`);
      setTransaction(response.data.data);
    } catch (error) {
      console.error('Error fetching transaction:', error);
      toast.error('Gagal memuat transaksi');
      navigate('/admin/transactions');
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
        label: 'Menunggu', 
        color: 'bg-yellow-100 text-yellow-700',
        bg: 'bg-yellow-50',
        border: 'border-yellow-200',
        icon: FiClock
      },
      'processing': { 
        label: 'Diproses', 
        color: 'bg-blue-100 text-blue-700',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        icon: FiPackage
      },
      'completed': { 
        label: 'Selesai', 
        color: 'bg-green-100 text-green-700',
        bg: 'bg-green-50',
        border: 'border-green-200',
        icon: FiCheck
      },
      'cancelled': { 
        label: 'Dibatalkan', 
        color: 'bg-red-100 text-red-700',
        bg: 'bg-red-50',
        border: 'border-red-200',
        icon: FiX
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Transaksi tidak ditemukan</p>
        <button
          onClick={() => navigate('/admin/transactions')}
          className="mt-4 text-purple-600 hover:underline"
        >
          Kembali ke Daftar Transaksi
        </button>
      </div>
    );
  }

  const status = getStatusBadge(transaction.status);
  const StatusIcon = status.icon;

  return (
    <div className="max-w-5xl mx-auto print:p-4">
      {/* Header - Sembunyikan saat print */}
      <div className="flex items-center gap-4 mb-6 print:hidden">
        <button
          onClick={() => navigate('/admin/transactions')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <FiArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          Detail Transaksi #{transaction.id}
        </h1>
        <div className="ml-auto flex gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <FiPrinter size={18} />
            <span className="hidden sm:inline">Cetak</span>
          </button>
        </div>
      </div>

      {/* Status Card */}
      <div className={`${status.bg} ${status.border} border rounded-lg p-6 mb-6`}>
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-full ${status.color} bg-white`}>
            <StatusIcon size={24} />
          </div>
          <div>
            <h2 className="font-semibold text-lg text-gray-800">
              Status: <span className={status.color}>{status.label}</span>
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {new Date(transaction.created_at).toLocaleString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
            {transaction.processed_at && (
              <p className="text-sm text-gray-500 mt-2">
                Diproses pada: {new Date(transaction.processed_at).toLocaleString('id-ID')}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Transaction Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FiPackage className="text-purple-600" />
              Detail Produk
            </h2>
            <div className="space-y-4">
              {transaction.items?.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.product_name}</p>
                    <p className="text-sm text-gray-500">
                      {item.quantity} x {formatRupiah(item.price)}
                    </p>
                  </div>
                  <p className="font-medium text-purple-600">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between font-bold">
              <span>Total</span>
              <span className="text-purple-600">{formatRupiah(transaction.total)}</span>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FiCalendar className="text-purple-600" />
              Timeline Transaksi
            </h2>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div className="w-0.5 h-12 bg-gray-300"></div>
                </div>
                <div>
                  <p className="font-medium">Pesanan Dibuat</p>
                  <p className="text-sm text-gray-500">
                    {new Date(transaction.created_at).toLocaleString('id-ID')}
                  </p>
                  <p className="text-sm text-gray-500">
                    Kasir: {transaction.kasir_name || '-'}
                  </p>
                </div>
              </div>

              {transaction.processed_at && (
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div className="w-0.5 h-12 bg-gray-300"></div>
                  </div>
                  <div>
                    <p className="font-medium">Pesanan Diproses</p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.processed_at).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              )}

              {transaction.status === 'completed' && (
                <div className="flex gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Pesanan Selesai</p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.updated_at || transaction.created_at).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              )}

              {transaction.status === 'cancelled' && (
                <div className="flex gap-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">Pesanan Dibatalkan</p>
                    <p className="text-sm text-gray-500">
                      {transaction.notes || 'Tidak ada alasan'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Customer & Payment Info */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FiUser className="text-purple-600" />
              Informasi Customer
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Nama</p>
                <p className="font-medium text-gray-800">
                  {transaction.customer_name || 'Umum'}
                </p>
              </div>
              {transaction.customer_phone && (
                <div>
                  <p className="text-sm text-gray-500">No. Telepon</p>
                  <p className="font-medium text-gray-800 flex items-center gap-2">
                    <FiPhone size={14} className="text-gray-400" />
                    {transaction.customer_phone}
                  </p>
                </div>
              )}
              {transaction.customer_address && (
                <div>
                  <p className="text-sm text-gray-500">Alamat</p>
                  <p className="font-medium text-gray-800 flex items-start gap-2">
                    <FiMapPin size={14} className="text-gray-400 mt-1" />
                    {transaction.customer_address}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Payment Info */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FiDollarSign className="text-purple-600" />
              Informasi Pembayaran
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatRupiah(transaction.total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Metode Pembayaran</span>
                <span className="font-medium capitalize">
                  {transaction.payment_method || 'Cash'}
                </span>
              </div>
              {transaction.notes && (
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-sm text-gray-500">Catatan:</p>
                  <p className="text-gray-700 mt-1">{transaction.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Kasir Info */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Informasi Kasir</h2>
            <div className="space-y-2">
              <p className="font-medium text-gray-800">
                {transaction.kasir_name || '-'}
              </p>
              {transaction.processed_by && (
                <p className="text-sm text-gray-500">
                  Diproses oleh: {transaction.processed_by}
                </p>
              )}
            </div>
          </div>

          {/* Admin Note - Hanya untuk admin */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-purple-700 flex items-start gap-2">
              <FiInfo className="mt-0.5 flex-shrink-0" size={16} />
              <span>
                Admin hanya dapat melihat detail transaksi. Untuk memproses pesanan, 
                silakan login sebagai kasir.
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Back to List Link - Sembunyikan saat print */}
      <div className="mt-8 text-center print:hidden">
        <Link
          to="/admin/transactions"
          className="text-purple-600 hover:underline inline-flex items-center gap-2"
        >
          <FiArrowLeft size={16} />
          Kembali ke Daftar Transaksi
        </Link>
      </div>
    </div>
  );
}