import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiSearch, FiPhone, FiMail, FiMapPin, FiUser } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function KasirCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/customers');
      setCustomers(response.data.data || []);
    } catch (error) {
      toast.error('Gagal memuat data customer');
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone?.includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Data Customer</h1>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="relative">
          <FiSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Cari customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Customers Grid */}
      {filteredCustomers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map(customer => (
            <div key={customer.id} className="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <FiUser className="text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{customer.name}</h3>
                  <p className="text-xs text-gray-500">ID: {customer.id}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                {customer.email && (
                  <p className="flex items-center gap-2 text-gray-600">
                    <FiMail size={14} className="text-gray-400" />
                    {customer.email}
                  </p>
                )}
                {customer.phone && (
                  <p className="flex items-center gap-2 text-gray-600">
                    <FiPhone size={14} className="text-gray-400" />
                    {customer.phone}
                  </p>
                )}
                {customer.address && (
                  <p className="flex items-start gap-2 text-gray-600">
                    <FiMapPin size={14} className="text-gray-400 mt-1" />
                    <span>{customer.address}</span>
                  </p>
                )}
              </div>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-400">
                  Member sejak: {new Date(customer.created_at).toLocaleDateString('id-ID')}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg">
          <FiUser size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Tidak ada data customer</p>
        </div>
      )}
    </div>
  );
}