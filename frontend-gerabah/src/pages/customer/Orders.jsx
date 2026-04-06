import { useState, useEffect } from 'react';
import { useCustomer } from '../../contexts/CustomerContext';
import api from '../../api/axios';
import { FiPackage } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { customer } = useCustomer();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get(`/transactions?customer_id=${customer.id}`);
      setOrders(response.data.data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'pending': 'bg-yellow-100 text-yellow-700',
      'processed': 'bg-blue-100 text-blue-700',
      'shipped': 'bg-purple-100 text-purple-700',
      'delivered': 'bg-green-100 text-green-700',
      'cancelled': 'bg-red-100 text-red-700'
    };
    return statusMap[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📦</div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Belum Ada Pesanan</h2>
        <p className="text-gray-500 mb-6">Yuk, mulai belanja produk gerabah</p>
        <Link
          to="/customer/products"
          className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700"
        >
          <FiPackage />
          Mulai Belanja
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-serif font-bold text-gray-800 mb-6">Pesanan Saya</h1>

      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">No. Pesanan</p>
                <p className="font-semibold">#{order.id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Tanggal</p>
                <p className="font-semibold">
                  {new Date(order.created_at).toLocaleDateString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="font-bold text-orange-600">{formatRupiah(order.total)}</p>
              </div>
              <div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
                  {order.status || 'Diproses'}
                </span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <Link
                to={`/customer/orders/${order.id}`}
                className="text-orange-600 hover:underline text-sm"
              >
                Lihat Detail →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}