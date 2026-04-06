import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { 
  FiDownload, FiCalendar, FiDollarSign, 
  FiShoppingBag, FiUsers, FiPackage,
  FiTrendingUp, FiBarChart2, FiPieChart
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function AdminReports() {
  const [loading, setLoading] = useState(false);
  const [reportType, setReportType] = useState('daily');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [reportData, setReportData] = useState(null);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let response;
      if (reportType === 'daily') {
        response = await api.get(`/transactions/daily-report?date=${date}`);
      } else if (reportType === 'monthly') {
        response = await api.get(`/transactions/monthly-report?year=${year}&month=${month}`);
      } else if (reportType === 'yearly') {
        response = await api.get(`/transactions/yearly-report?year=${year}`);
      }
      setReportData(response.data.data);
    } catch (error) {
      toast.error('Gagal memuat laporan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, date, month, year]);

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const handleExport = () => {
    // Implement export to CSV/PDF
    toast.info('Fitur export sedang dalam pengembangan');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Laporan</h1>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
        >
          <FiDownload size={18} />
          Export
        </button>
      </div>

      {/* Report Controls */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <FiBarChart2 className="text-gray-400" />
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="daily">Harian</option>
              <option value="monthly">Bulanan</option>
              <option value="yearly">Tahunan</option>
            </select>
          </div>

          {reportType === 'daily' && (
            <div className="flex items-center gap-2">
              <FiCalendar className="text-gray-400" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          )}

          {reportType === 'monthly' && (
            <>
              <div className="flex items-center gap-2">
                <FiCalendar className="text-gray-400" />
                <select
                  value={month}
                  onChange={(e) => setMonth(parseInt(e.target.value))}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                >
                  {[...Array(12)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2000, i, 1).toLocaleString('id-ID', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value))}
                  min="2020"
                  max="2030"
                  className="px-3 py-2 border border-gray-300 rounded-lg w-24"
                />
              </div>
            </>
          )}

          {reportType === 'yearly' && (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                min="2020"
                max="2030"
                className="px-3 py-2 border border-gray-300 rounded-lg w-24"
              />
            </div>
          )}
        </div>
      </div>

      {/* Report Content */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
        </div>
      ) : reportData ? (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FiShoppingBag className="text-blue-600 text-xl" />
                </div>
              </div>
              <p className="text-sm text-gray-500">Total Transaksi</p>
              <p className="text-2xl font-bold text-gray-800">
                {reportData.total_transaksi || 0}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <FiDollarSign className="text-green-600 text-xl" />
                </div>
              </div>
              <p className="text-sm text-gray-500">Total Pendapatan</p>
              <p className="text-2xl font-bold text-gray-800">
                {formatRupiah(reportData.total_pendapatan || 0)}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <FiUsers className="text-purple-600 text-xl" />
                </div>
              </div>
              <p className="text-sm text-gray-500">Total Customer</p>
              <p className="text-2xl font-bold text-gray-800">
                {reportData.total_customer || 0}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <FiPackage className="text-yellow-600 text-xl" />
                </div>
              </div>
              <p className="text-sm text-gray-500">Rata-rata Transaksi</p>
              <p className="text-2xl font-bold text-gray-800">
                {formatRupiah(reportData.total_pendapatan / (reportData.total_transaksi || 1))}
              </p>
            </div>
          </div>

          {/* Details Table */}
          {reportData.transaksi && reportData.transaksi.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="font-semibold text-gray-800">Detail Transaksi</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Waktu</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Kasir</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {reportData.transaksi.map((trx, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm">#{trx.transaction_id}</td>
                        <td className="px-6 py-4 text-sm">
                          {new Date(trx.waktu).toLocaleString('id-ID')}
                        </td>
                        <td className="px-6 py-4 text-sm">{trx.kasir}</td>
                        <td className="px-6 py-4 text-sm">{trx.customer || 'Umum'}</td>
                        <td className="px-6 py-4 text-sm font-medium">{formatRupiah(trx.total)}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            trx.status === 'completed' ? 'bg-green-100 text-green-700' :
                            trx.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            trx.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {trx.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg">
          <p className="text-gray-500">Tidak ada data untuk ditampilkan</p>
        </div>
      )}
    </div>
  );
}