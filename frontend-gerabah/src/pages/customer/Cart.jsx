import { useState } from 'react';
import { useCustomer } from '../../contexts/CustomerContext';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiCreditCard, FiMapPin, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../api/axios';

export default function CustomerCart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart, customer } = useCustomer();
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [notes, setNotes] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const navigate = useNavigate();

  const formatRupiah = (price) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  };

  // Proses checkout
  const handleCheckout = async () => {
    if (!customer) {
      toast.warning('Silakan login terlebih dahulu');
      navigate('/login');
      return;
    }

    if (cart.length === 0) {
      toast.error('Keranjang belanja kosong');
      return;
    }

    if (!paymentMethod) {
      toast.error('Pilih metode pembayaran');
      return;
    }

    setLoading(true);
    try {
      const items = cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity
      }));

      // Kirim request ke backend (endpoint /transactions sudah otomatis /api/transactions karena baseURL)
      const response = await api.post('/transactions', {
        customer_id: customer.id,
        items: items,
        payment_method: paymentMethod,
        notes: notes || 'Tidak ada catatan'
      });

      toast.success('Checkout berhasil! Pesanan Anda sedang diproses');
      clearCart(); // kosongkan keranjang setelah sukses
      navigate(`/customer/orders/${response.data.data.transaction_id}`);
      
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Checkout gagal, silakan coba lagi');
    } finally {
      setLoading(false);
    }
  };

  // Tampilan keranjang (sebelum checkout)
  if (!checkoutMode) {
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Keranjang Belanja</h1>

        {cart.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <FiShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Keranjang Kosong</h2>
            <p className="text-gray-500 mb-6">Yuk, mulai belanja produk gerabah</p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700"
            >
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Daftar item keranjang */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow-sm p-4 flex gap-4">
                  <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center">
                    {item.image ? (
                      <img src={`http://localhost:4000/uploads/${item.image}`} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <span className="text-3xl">🏺</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{item.name}</h3>
                        <p className="text-sm text-gray-500">{item.category}</p>
                        <p className="text-sm font-medium text-orange-600 mt-1">
                          {formatRupiah(item.price)}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-gray-300 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-3 py-1 hover:bg-gray-100"
                        >
                          <FiMinus size={16} />
                        </button>
                        <span className="px-4 py-1 border-x border-gray-300 min-w-[40px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-3 py-1 hover:bg-gray-100"
                        >
                          <FiPlus size={16} />
                        </button>
                      </div>
                      <span className="font-bold text-orange-600">
                        {formatRupiah(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Ringkasan belanja */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-20">
                <h2 className="font-semibold text-gray-800 mb-4">Ringkasan Belanja</h2>
                <div className="space-y-3 mb-4">
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{item.name} x{item.quantity}</span>
                      <span className="font-medium">{formatRupiah(item.price * item.quantity)}</span>
                    </div>
                  ))}
                  <div className="border-t border-gray-200 pt-3 mt-3">
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-orange-600">{formatRupiah(cartTotal)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setCheckoutMode(true)}
                  className="w-full bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 transition-colors mb-3"
                >
                  Checkout Sekarang
                </button>

                <Link
                  to="/products"
                  className="block text-center text-sm text-orange-600 hover:underline"
                >
                  Lanjut Belanja
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // TAMPILAN CHECKOUT
  // ==========================================
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Konfirmasi Pesanan</h1>

      {/* Informasi Customer */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FiCheckCircle className="text-green-600" />
          Informasi Pengiriman
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Lengkap
            </label>
            <input
              type="text"
              value={customer?.username || ''}
              readOnly
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              value={customer?.email || ''}
              readOnly
              className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              No. Telepon
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081234567890"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
              <FiMapPin className="text-gray-500" />
              Alamat Pengiriman
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Jl. Contoh No. 123, Kelurahan, Kecamatan, Kota, Provinsi, Kode Pos"
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Metode Pembayaran */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-4">Metode Pembayaran</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="payment"
              value="cash"
              checked={paymentMethod === 'cash'}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-4 h-4 text-orange-600"
            />
            <FiCreditCard className="text-gray-500" />
            <span className="flex-1">Tunai (Bayar di tempat)</span>
          </label>
          <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="payment"
              value="transfer"
              checked={paymentMethod === 'transfer'}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-4 h-4 text-orange-600"
            />
            <FiCreditCard className="text-gray-500" />
            <span className="flex-1">Transfer Bank</span>
          </label>
          <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              name="payment"
              value="qris"
              checked={paymentMethod === 'qris'}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-4 h-4 text-orange-600"
            />
            <FiCreditCard className="text-gray-500" />
            <span className="flex-1">QRIS</span>
          </label>
        </div>
      </div>

      {/* Catatan */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-4">Catatan (Opsional)</h2>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Tolong dibungkus dengan bubble wrap, Jangan dibengkokkan, dll"
          rows="3"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
        />
        <p className="text-xs text-gray-400 mt-2">* Catatan akan disampaikan ke toko</p>
      </div>

      {/* Ringkasan Pesanan */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-gray-800 mb-4">Ringkasan Pesanan</h2>
        <div className="space-y-3">
          {cart.map((item, index) => (
            <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
              <div>
                <p className="font-medium text-gray-800">{item.name}</p>
                <p className="text-sm text-gray-500">{item.quantity} x {formatRupiah(item.price)}</p>
              </div>
              <p className="font-medium text-orange-600">{formatRupiah(item.price * item.quantity)}</p>
            </div>
          ))}
          <div className="flex justify-between font-bold pt-2">
            <span>Total</span>
            <span className="text-orange-600">{formatRupiah(cartTotal)}</span>
          </div>
        </div>
      </div>

      {/* Tombol Aksi */}
      <div className="flex gap-3">
        <button
          onClick={() => setCheckoutMode(false)}
          className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Kembali
        </button>
        <button
          onClick={handleCheckout}
          disabled={loading || !paymentMethod}
          className="flex-1 bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Memproses...' : 'Konfirmasi Pesanan'}
        </button>
      </div>

      <p className="text-xs text-center text-gray-400 mt-4">
        Dengan mengkonfirmasi pesanan, Anda menyetujui syarat dan ketentuan yang berlaku
      </p>
    </div>
  );
}