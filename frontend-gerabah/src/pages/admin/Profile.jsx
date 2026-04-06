import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../api/axios';
import { FiUser, FiMail, FiCalendar, FiEdit2, FiSave, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function AdminProfile() {
  const { user: authUser, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      setProfile(response.data.user);
      setFormData({
        username: response.data.user.username,
        email: response.data.user.email || ''
      });
    } catch (error) {
      toast.error('Gagal memuat profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.put('/users/profile', formData);
      setProfile(response.data.user);
      setUser(response.data.user);
      setIsEditing(false);
      toast.success('Profile berhasil diupdate');
    } catch (error) {
      toast.error('Gagal mengupdate profile');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Profile Admin</h1>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-purple-800 px-6 py-8 text-white">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
              <FiUser size={40} />
            </div>
            <div>
              <h2 className="text-2xl font-semibold">{profile?.username}</h2>
              <p className="text-purple-200 flex items-center gap-1 mt-1">
                <FiMail size={14} /> {profile?.email || 'Belum ada email'}
              </p>
              <span className="inline-block mt-2 px-3 py-1 bg-white/20 rounded-full text-sm">
                👑 Admin
              </span>
            </div>
          </div>
        </div>

        <div className="p-6">
          {!isEditing ? (
            <div className="space-y-4">
              <div className="border-b border-gray-200 pb-4">
                <p className="text-sm text-gray-500">Username</p>
                <p className="font-medium text-gray-800">{profile?.username}</p>
              </div>
              <div className="border-b border-gray-200 pb-4">
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-800">{profile?.email || '-'}</p>
              </div>
              <div className="border-b border-gray-200 pb-4">
                <p className="text-sm text-gray-500">Role</p>
                <p className="font-medium text-purple-600">Admin</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Member Sejak</p>
                <p className="font-medium text-gray-800">
                  {new Date(profile?.created_at).toLocaleDateString('id-ID', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <button
                onClick={() => setIsEditing(true)}
                className="mt-4 flex items-center gap-2 text-purple-600 hover:text-purple-800"
              >
                <FiEdit2 /> Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex items-center gap-2 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700">
                  <FiSave /> Simpan
                </button>
                <button type="button" onClick={() => setIsEditing(false)} className="flex items-center gap-2 bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300">
                  <FiX /> Batal
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}