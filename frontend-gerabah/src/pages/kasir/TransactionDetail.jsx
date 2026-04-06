import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import Receipt from '../../components/common/Receipt';
import { useReactToPrint } from 'react-to-print';
import { 
  FiArrowLeft, FiPrinter, FiCheck, FiX, FiClock,
  FiUser, FiPackage, FiDollarSign, FiMapPin, FiPhone,
  FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function KasirTransactionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const receiptRef = useRef();

  useEffect(() => {
    fetchTransaction();
  }, [id]);

  const fetchTransaction = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/transactions/${id}`);
      setTransaction(response.data.data);
    } catch (error) {
      toast.error('Gagal memuat transaksi');
      navigate('/kasir/transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleProcess = async () => {
    if (!window.confirm('Proses pesanan ini?')) return;
    
    setProcessing(true);
    try {
      await api.put(`/transactions/${id}/process`);
      toast.success('Pesanan sedang diproses');
      fetchTransaction();
    } catch (error) {
      toast.error('Gagal memproses pesanan');
    } finally {
      setProcessing(false);
    }
  };

  const handleComplete = async () => {
    if (!window.confirm('Selesaikan pesanan ini?')) return;
    
    setProcessing(true);
    try {
      await api.put(`/transactions/${id}/complete`);
      toast.success('Pesanan selesai');
      fetchTransaction();
    } catch (error) {
      toast.error('Gagal menyelesaikan pesanan');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      toast.error('Alasan pembatalan harus diisi');
      return;
    }
    
    setProcessing(true);
    try {
      await api.put(`/transactions/${id}/cancel`, { reason: cancelReason });
      toast.success('Pesanan dibatalkan');
      setShowCancelModal(false);
      setCancelReason('');
      fetchTransaction();
    } catch (error) {
      toast.error('Gagal membatalkan pesanan');
    } finally {
      setProcessing(false);
    }
  };

  const handlePrint = useReactToPrint({
    content: () => receiptRef.current,
    documentTitle: `Struk-Transaksi-${id}`,
  });

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': { label: 'Menunggu', color: 'bg-yellow-100 text-yellow-700', icon: FiClock },
      'processing': { label: 'Diproses', color: 'bg-blue-100 text-blue-700', icon: FiRefreshCw },
      'completed': { label: 'Selesai', color: 'bg-green-100 text-green-700', icon: FiCheck },
      'cancelled': { label: 'Dibatalkan', color: 'bg-red-100 text-red-700', icon: FiX }
    };
    return statusMap[status] || statusMap.pending;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  const status = getStatusBadge(transaction.status);
  const StatusIcon = status.icon;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/kasir/transactions')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <FiArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          Detail Transaksi #{transaction.id}
        </h1>
        <div className={`ml-auto px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${status.color}`}>
          <StatusIcon size={16} />
          {status.label}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex gap-3 flex-wrap">
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
        >
          <FiPrinter /> Cetak Struk
        </button>
        
        {transaction.status === 'pending' && (
          <button
            onClick={handleProcess}
            disabled={processing}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300"
          >
            <FiRefreshCw className={processing ? 'animate-spin' : ''} /> 
            {processing ? 'Memproses...' : 'Proses Pesanan'}
          </button>
        )}
        
        {transaction.status === 'processing' && (
          <button
            onClick={handleComplete}
            disabled={processing}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300"
          >
            <FiCheck /> Selesaikan
          </button>
        )}
        
        {(transaction.status === 'pending' || transaction.status === 'processing') && (
          <button
            onClick={() => setShowCancelModal(true)}
            disabled={processing}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300"
          >
            <FiX /> Batalkan
          </button>
        )}
      </div>

      {/* Customer Info */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FiUser /> Informasi Customer
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Nama</p>
            <p className="font-medium">{transaction.customer_name || 'Umum'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">No. Telepon</p>
            <p className="font-medium">{transaction.customer_phone || '-'}</p>
          </div>
          {transaction.customer_address && (
            <div className="col-span-2">
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <FiMapPin /> Alamat
              </p>
              <p className="font-medium">{transaction.customer_address}</p>
            </div>
          )}
        </div>
      </div>

      {/* Items */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FiPackage /> Detail Pesanan
        </h2>
        <div className="space-y-3">
          {transaction.items?.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100">
              <div>
                <p className="font-medium">{item.product_name}</p>
                <p className="text-sm text-gray-500">
                  {item.quantity} x {formatRupiah(item.price)}
                </p>
              </div>
              <p className="font-medium">{formatRupiah(item.subtotal)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Summary */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FiDollarSign /> Ringkasan Pembayaran
        </h2>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">{formatRupiah(transaction.total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Metode Pembayaran</span>
            <span className="font-medium capitalize">{transaction.payment_method || 'Cash'}</span>
          </div>
          {transaction.notes && (
            <div className="pt-2 border-t border-gray-200">
              <p className="text-sm text-gray-500">Catatan:</p>
              <p className="text-gray-700">{transaction.notes}</p>
            </div>
          )}
          <div className="pt-2 border-t border-gray-200 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-green-600">{formatRupiah(transaction.total)}</span>
          </div>
        </div>
      </div>

      {/* Timestamps */}
      <div className="mt-6 text-xs text-gray-400 text-right">
        <p>Dibuat: {new Date(transaction.created_at).toLocaleString('id-ID')}</p>
        {transaction.processed_at && (
          <p>Diproses: {new Date(transaction.processed_at).toLocaleString('id-ID')}</p>
        )}
      </div>

      {/* Hidden Receipt for Printing */}
      <div className="hidden">
        <Receipt
          ref={receiptRef}
          transaction={transaction}
          customer={transaction.customer_name}
          items={transaction.items || []}
          total={transaction.total}
          kasirName={user?.username}
        />
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Batalkan Pesanan</h3>
            <p className="text-sm text-gray-600 mb-4">
              Masukkan alasan pembatalan pesanan #{transaction.id}
            </p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
              rows="3"
              placeholder="Alasan pembatalan..."
              required
            />
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                disabled={processing}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
              >
                {processing ? 'Memproses...' : 'Batalkan Pesanan'}
              </button>
              <button
                onClick={() => setShowCancelModal(false)}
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