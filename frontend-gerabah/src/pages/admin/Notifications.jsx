import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { 
  FiBell, FiCheck, FiClock, FiX, FiFilter,
  FiCheckCircle, FiAlertCircle, FiInfo, FiShoppingBag,
  FiUser, FiPackage, FiDollarSign, FiRefreshCw
} from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [typeFilter, setTypeFilter] = useState('all'); // all, info, success, warning, error

  useEffect(() => {
    fetchNotifications();
    
    // Refresh notifikasi setiap 30 detik
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Gagal memuat notifikasi');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, is_read: true } : n
      ));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      toast.success('Semua notifikasi telah dibaca');
    } catch (error) {
      toast.error('Gagal menandai semua notifikasi');
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(notifications.filter(n => n.id !== id));
      toast.success('Notifikasi dihapus');
    } catch (error) {
      toast.error('Gagal menghapus notifikasi');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success':
        return <FiCheckCircle className="text-green-600" size={24} />;
      case 'warning':
        return <FiAlertCircle className="text-yellow-600" size={24} />;
      case 'error':
        return <FiX className="text-red-600" size={24} />;
      default:
        return <FiInfo className="text-blue-600" size={24} />;
    }
  };

  const getNotificationBg = (type, isRead) => {
    if (isRead) return 'bg-white';
    switch (type) {
      case 'success': return 'bg-green-50';
      case 'warning': return 'bg-yellow-50';
      case 'error': return 'bg-red-50';
      default: return 'bg-blue-50';
    }
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'baru saja';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} menit lalu`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} jam lalu`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} hari lalu`;
    return date.toLocaleDateString('id-ID');
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread' && n.is_read) return false;
    if (filter === 'read' && !n.is_read) return false;
    if (typeFilter !== 'all' && n.type !== typeFilter) return false;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const stats = {
    total: notifications.length,
    unread: unreadCount,
    read: notifications.length - unreadCount,
    success: notifications.filter(n => n.type === 'success').length,
    warning: notifications.filter(n => n.type === 'warning').length,
    error: notifications.filter(n => n.type === 'error').length,
    info: notifications.filter(n => n.type === 'info' || !n.type).length
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifikasi Admin</h1>
          <p className="text-gray-500 mt-1">
            Kelola semua notifikasi dan aktivitas sistem
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <FiCheck size={18} />
            Tandai Semua Dibaca
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-4 border-l-4 border-purple-600">
          <p className="text-sm text-gray-500">Total</p>
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border-l-4 border-yellow-600">
          <p className="text-sm text-gray-500">Belum Dibaca</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.unread}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border-l-4 border-green-600">
          <p className="text-sm text-gray-500">Success</p>
          <p className="text-2xl font-bold text-green-600">{stats.success}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border-l-4 border-yellow-600">
          <p className="text-sm text-gray-500">Warning</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.warning}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border-l-4 border-red-600">
          <p className="text-sm text-gray-500">Error</p>
          <p className="text-2xl font-bold text-red-600">{stats.error}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border-l-4 border-blue-600">
          <p className="text-sm text-gray-500">Info</p>
          <p className="text-2xl font-bold text-blue-600">{stats.info}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Status:</span>
          </div>
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-sm ${
              filter === 'all'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1 rounded-full text-sm ${
              filter === 'unread'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Belum Dibaca ({stats.unread})
          </button>
          <button
            onClick={() => setFilter('read')}
            className={`px-3 py-1 rounded-full text-sm ${
              filter === 'read'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Sudah Dibaca
          </button>

          <div className="w-px h-8 bg-gray-300 mx-2"></div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Tipe:</span>
          </div>
          <button
            onClick={() => setTypeFilter('all')}
            className={`px-3 py-1 rounded-full text-sm ${
              typeFilter === 'all'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setTypeFilter('success')}
            className={`px-3 py-1 rounded-full text-sm ${
              typeFilter === 'success'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FiCheckCircle className="inline mr-1" size={12} />
            Success
          </button>
          <button
            onClick={() => setTypeFilter('warning')}
            className={`px-3 py-1 rounded-full text-sm ${
              typeFilter === 'warning'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FiAlertCircle className="inline mr-1" size={12} />
            Warning
          </button>
          <button
            onClick={() => setTypeFilter('error')}
            className={`px-3 py-1 rounded-full text-sm ${
              typeFilter === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FiX className="inline mr-1" size={12} />
            Error
          </button>
          <button
            onClick={() => setTypeFilter('info')}
            className={`px-3 py-1 rounded-full text-sm ${
              typeFilter === 'info'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FiInfo className="inline mr-1" size={12} />
            Info
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.length > 0 ? (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`${getNotificationBg(notif.type, notif.is_read)} rounded-lg shadow-sm p-6 transition-all hover:shadow-md`}
            >
              <div className="flex gap-4">
                {/* Icon */}
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center">
                    {getNotificationIcon(notif.type)}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800 text-lg">
                        {notif.title}
                      </h3>
                      <p className="text-gray-600 mt-1">
                        {notif.message}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-400 flex items-center gap-1">
                        <FiClock size={14} />
                        {getTimeAgo(notif.created_at)}
                      </span>
                      {!notif.is_read && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="p-1 text-gray-400 hover:text-purple-600 transition-colors"
                          title="Tandai dibaca"
                        >
                          <FiCheck size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notif.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Hapus"
                      >
                        <FiX size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Related Link */}
                  {notif.link && (
                    <Link
                      to={notif.link}
                      className="inline-flex items-center gap-1 text-purple-600 hover:underline mt-3 text-sm"
                      onClick={() => !notif.is_read && markAsRead(notif.id)}
                    >
                      Lihat Detail →
                    </Link>
                  )}

                  {/* Metadata */}
                  <div className="flex gap-4 mt-3 text-xs text-gray-400">
                    <span>ID: {notif.id}</span>
                    <span>Tipe: {notif.type || 'info'}</span>
                    <span>Status: {notif.is_read ? 'Sudah dibaca' : 'Belum dibaca'}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🔔</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              Tidak Ada Notifikasi
            </h3>
            <p className="text-gray-500">
              {filter !== 'all' || typeFilter !== 'all'
                ? 'Tidak ada notifikasi dengan filter yang dipilih'
                : 'Belum ada notifikasi untuk ditampilkan'}
            </p>
            {(filter !== 'all' || typeFilter !== 'all') && (
              <button
                onClick={() => {
                  setFilter('all');
                  setTypeFilter('all');
                }}
                className="mt-4 text-purple-600 hover:underline"
              >
                Reset Filter
              </button>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      {filteredNotifications.length > 0 && (
        <div className="flex justify-between items-center text-sm text-gray-500">
          <p>
            Menampilkan {filteredNotifications.length} dari {notifications.length} notifikasi
          </p>
          <button
            onClick={fetchNotifications}
            className="flex items-center gap-1 text-purple-600 hover:underline"
          >
            <FiRefreshCw size={14} />
            Refresh
          </button>
        </div>
      )}
    </div>
  );
}