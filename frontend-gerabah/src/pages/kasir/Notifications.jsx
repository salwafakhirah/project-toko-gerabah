import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiBell, FiCheck, FiClock, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function KasirNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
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
      console.error('Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      toast.success('Semua notifikasi telah dibaca');
    } catch (error) {
      toast.error('Gagal menandai notifikasi');
    }
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'baru saja';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} menit lalu`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} jam lalu`;
    return `${Math.floor(seconds / 86400)} hari lalu`;
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifikasi Kasir</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              Anda memiliki {unreadCount} notifikasi belum dibaca
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <FiCheck size={18} />
            Tandai Semua Dibaca
          </button>
        )}
      </div>

      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map(notif => (
            <div
              key={notif.id}
              className={`bg-white rounded-lg shadow-sm p-4 ${!notif.is_read ? 'border-l-4 border-green-600' : ''}`}
            >
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <FiBell className={`${!notif.is_read ? 'text-green-600' : 'text-gray-400'}`} size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-800">{notif.title}</h3>
                      <p className="text-gray-600 mt-1">{notif.message}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <FiClock size={12} />
                        {getTimeAgo(notif.created_at)}
                      </span>
                      {!notif.is_read && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="text-gray-400 hover:text-green-600"
                          title="Tandai dibaca"
                        >
                          <FiCheck size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                  {notif.link && (
                    <Link
                      to={notif.link}
                      className="text-green-600 hover:underline text-sm mt-2 inline-block"
                      onClick={() => !notif.is_read && markAsRead(notif.id)}
                    >
                      Lihat Detail →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <FiBell size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Tidak ada notifikasi</p>
          </div>
        )}
      </div>
    </div>
  );
}