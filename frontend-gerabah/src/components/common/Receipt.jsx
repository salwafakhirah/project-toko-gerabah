import { forwardRef } from 'react';
import company from '../../config/company';

const Receipt = forwardRef(({ transaction, customer, items, total, kasirName }, ref) => {
  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getCurrentDateTime = () => {
    return new Date().toLocaleString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div ref={ref} className="bg-white p-4 max-w-sm mx-auto text-xs" style={{ fontFamily: 'monospace', width: '58mm' }}>
      {/* Header */}
      <div className="text-center mb-2">
        <h1 className="text-sm font-bold uppercase tracking-wider">{company.name}</h1>
        <p className="text-[10px]">{company.tagline}</p>
        <p className="text-[8px] mt-1">{company.address}</p>
        <p className="text-[8px]">Telp: {company.phone}</p>
      </div>

      <div className="border-t border-dashed border-gray-400 my-2"></div>

      {/* Info Transaksi */}
      <div className="mb-2">
        <p className="flex justify-between text-[8px]">
          <span>No. Transaksi:</span>
          <span className="font-bold">#{transaction?.id}</span>
        </p>
        <p className="flex justify-between text-[8px]">
          <span>Tanggal:</span>
          <span>{getCurrentDateTime()}</span>
        </p>
        <p className="flex justify-between text-[8px]">
          <span>Kasir:</span>
          <span>{kasirName || 'Kasir'}</span>
        </p>
        <p className="flex justify-between text-[8px]">
          <span>Customer:</span>
          <span>{customer || 'Umum'}</span>
        </p>
      </div>

      <div className="border-t border-dashed border-gray-400 my-2"></div>

      {/* Items */}
      <div className="space-y-1">
        {items?.map((item, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-1 text-[8px]">
            <div className="col-span-6 truncate">{item.product_name}</div>
            <div className="col-span-2 text-right">{item.quantity}</div>
            <div className="col-span-2 text-right">{formatRupiah(item.price)}</div>
            <div className="col-span-2 text-right">{formatRupiah(item.subtotal)}</div>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-400 my-2"></div>

      {/* Total */}
      <div className="space-y-1">
        <div className="flex justify-between text-[9px] font-bold">
          <span>TOTAL</span>
          <span>{formatRupiah(total)}</span>
        </div>
      </div>

      <div className="border-t border-dashed border-gray-400 my-2"></div>

      {/* Footer */}
      <div className="text-center text-[8px] space-y-1">
        <p>Terima Kasih atas Kunjungan Anda</p>
        <p>Barang yang sudah dibeli tidak dapat dikembalikan</p>
        <p className="mt-1">{company.name}</p>
      </div>
    </div>
  );
});

Receipt.displayName = 'Receipt';

export default Receipt;