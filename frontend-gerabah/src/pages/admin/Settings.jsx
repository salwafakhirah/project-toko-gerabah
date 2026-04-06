import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { 
  FiSave, FiX, FiEdit2, FiTrash2, FiPlus,
  FiUser, FiMail, FiLock, FiShield, FiGlobe,
  FiCamera, FiBell, FiDatabase, FiSettings,
  FiChevronRight, FiToggleLeft, FiToggleRight
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import company from '../../config/company';

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    company: {
      name: company.name,
      tagline: company.tagline,
      address: company.address,
      phone: company.phone,
      whatsapp: company.whatsapp,
      email: company.email,
      website: company.website,
      npwp: company.npwp,
      siup: company.siup,
      openingHours: company.openingHours
    },
    notifications: {
      emailNotifications: true,
      pushNotifications: true,
      orderNotifications: true,
      stockNotifications: true,
      reportNotifications: false
    },
    security: {
      twoFactorAuth: false,
      sessionTimeout: 30,
      maxLoginAttempts: 5,
      passwordExpiry: 90
    },
    system: {
      maintenanceMode: false,
      debugMode: false,
      cacheEnabled: true,
      backupFrequency: 'daily'
    }
  });

  const [bankAccounts, setBankAccounts] = useState(company.bankAccounts || []);
  const [socialMedia, setSocialMedia] = useState(company.socialMedia || {});
  const [newBankAccount, setNewBankAccount] = useState({ bank: '', accountNumber: '', accountName: '' });

  const tabs = [
    { id: 'general', label: 'Umum', icon: FiGlobe },
    { id: 'company', label: 'Perusahaan', icon: FiDatabase },
    { id: 'bank', label: 'Rekening Bank', icon: FiSave },
    { id: 'social', label: 'Sosial Media', icon: FiCamera },
    { id: 'notifications', label: 'Notifikasi', icon: FiBell },
    { id: 'security', label: 'Keamanan', icon: FiShield },
    { id: 'system', label: 'Sistem', icon: FiSettings }
  ];

  const handleCompanyChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      company: {
        ...prev.company,
        [name]: value
      }
    }));
  };

  const handleNotificationsChange = (e) => {
    const { name, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [name]: checked
      }
    }));
  };

  const handleSecurityChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      security: {
        ...prev.security,
        [name]: type === 'checkbox' ? checked : value
      }
    }));
  };

  const handleSystemChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      system: {
        ...prev.system,
        [name]: type === 'checkbox' ? checked : value
      }
    }));
  };

  const handleSocialMediaChange = (e) => {
    const { name, value } = e.target;
    setSocialMedia(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddBankAccount = () => {
    if (newBankAccount.bank && newBankAccount.accountNumber && newBankAccount.accountName) {
      setBankAccounts([...bankAccounts, newBankAccount]);
      setNewBankAccount({ bank: '', accountNumber: '', accountName: '' });
      toast.success('Rekening bank berhasil ditambahkan');
    } else {
      toast.error('Semua field harus diisi');
    }
  };

  const handleDeleteBankAccount = (index) => {
    const updated = bankAccounts.filter((_, i) => i !== index);
    setBankAccounts(updated);
    toast.success('Rekening bank dihapus');
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      // Simulasi API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success('Pengaturan berhasil disimpan');
    } catch (error) {
      toast.error('Gagal menyimpan pengaturan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Pengaturan</h1>
          <p className="text-gray-500 mt-1">Kelola semua pengaturan sistem dan perusahaan</p>
        </div>
        <button
          onClick={handleSaveSettings}
          disabled={loading}
          className="flex items-center gap-2 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-300 transition-colors"
        >
          <FiSave size={18} />
          {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-sm p-1 flex flex-wrap gap-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === tab.id
                ? 'bg-purple-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Pengaturan Umum
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Perusahaan
                </label>
                <input
                  type="text"
                  name="name"
                  value={settings.company.name}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tagline
                </label>
                <input
                  type="text"
                  name="tagline"
                  value={settings.company.tagline}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Alamat
                </label>
                <textarea
                  name="address"
                  value={settings.company.address}
                  onChange={handleCompanyChange}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Telepon
                </label>
                <input
                  type="text"
                  name="phone"
                  value={settings.company.phone}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  WhatsApp
                </label>
                <input
                  type="text"
                  name="whatsapp"
                  value={settings.company.whatsapp}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={settings.company.email}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Website
                </label>
                <input
                  type="text"
                  name="website"
                  value={settings.company.website}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Company Settings */}
        {activeTab === 'company' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Informasi Perusahaan
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  NPWP
                </label>
                <input
                  type="text"
                  name="npwp"
                  value={settings.company.npwp}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SIUP
                </label>
                <input
                  type="text"
                  name="siup"
                  value={settings.company.siup}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jam Operasional
                </label>
                <input
                  type="text"
                  name="openingHours"
                  value={settings.company.openingHours}
                  onChange={handleCompanyChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Bank Accounts */}
        {activeTab === 'bank' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Rekening Bank
            </h2>
            
            <div className="space-y-4">
              {bankAccounts.map((acc, index) => (
                <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{acc.bank}</p>
                    <p className="text-sm text-gray-600">{acc.accountNumber} - {acc.accountName}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteBankAccount(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              ))}

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-medium text-gray-700 mb-4">Tambah Rekening Baru</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Nama Bank"
                    value={newBankAccount.bank}
                    onChange={(e) => setNewBankAccount({...newBankAccount, bank: e.target.value})}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Nomor Rekening"
                    value={newBankAccount.accountNumber}
                    onChange={(e) => setNewBankAccount({...newBankAccount, accountNumber: e.target.value})}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Atas Nama"
                    value={newBankAccount.accountName}
                    onChange={(e) => setNewBankAccount({...newBankAccount, accountName: e.target.value})}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <button
                  onClick={handleAddBankAccount}
                  className="mt-4 flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700"
                >
                  <FiPlus size={18} />
                  Tambah Rekening
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Social Media */}
        {activeTab === 'social' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Sosial Media
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram
                </label>
                <input
                  type="text"
                  name="instagram"
                  value={socialMedia.instagram || ''}
                  onChange={handleSocialMediaChange}
                  placeholder="@username"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook
                </label>
                <input
                  type="text"
                  name="facebook"
                  value={socialMedia.facebook || ''}
                  onChange={handleSocialMediaChange}
                  placeholder="nama halaman"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  TikTok
                </label>
                <input
                  type="text"
                  name="tiktok"
                  value={socialMedia.tiktok || ''}
                  onChange={handleSocialMediaChange}
                  placeholder="@username"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

        {/* Notifications Settings */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Pengaturan Notifikasi
            </h2>
            
            <div className="space-y-4">
              {[
                { id: 'emailNotifications', label: 'Notifikasi Email' },
                { id: 'pushNotifications', label: 'Notifikasi Push' },
                { id: 'orderNotifications', label: 'Notifikasi Pesanan Baru' },
                { id: 'stockNotifications', label: 'Notifikasi Stok Menipis' },
                { id: 'reportNotifications', label: 'Notifikasi Laporan' }
              ].map(item => (
                <div key={item.id} className="flex items-center justify-between py-2">
                  <span className="text-gray-700">{item.label}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name={item.id}
                      checked={settings.notifications[item.id]}
                      onChange={handleNotificationsChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Security Settings */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Pengaturan Keamanan
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-700">Two-Factor Authentication</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="twoFactorAuth"
                    checked={settings.security.twoFactorAuth}
                    onChange={handleSecurityChange}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session Timeout (menit)
                </label>
                <input
                  type="number"
                  name="sessionTimeout"
                  value={settings.security.sessionTimeout}
                  onChange={handleSecurityChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maksimal Percobaan Login
                </label>
                <input
                  type="number"
                  name="maxLoginAttempts"
                  value={settings.security.maxLoginAttempts}
                  onChange={handleSecurityChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Masa Berlaku Password (hari)
                </label>
                <input
                  type="number"
                  name="passwordExpiry"
                  value={settings.security.passwordExpiry}
                  onChange={handleSecurityChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

        {/* System Settings */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
              Pengaturan Sistem
            </h2>
            
            <div className="space-y-4">
              {[
                { id: 'maintenanceMode', label: 'Mode Maintenance' },
                { id: 'debugMode', label: 'Mode Debug' },
                { id: 'cacheEnabled', label: 'Aktifkan Cache' }
              ].map(item => (
                <div key={item.id} className="flex items-center justify-between py-2">
                  <span className="text-gray-700">{item.label}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name={item.id}
                      checked={settings.system[item.id]}
                      onChange={handleSystemChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Frekuensi Backup
                </label>
                <select
                  name="backupFrequency"
                  value={settings.system.backupFrequency}
                  onChange={handleSystemChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="hourly">Setiap Jam</option>
                  <option value="daily">Setiap Hari</option>
                  <option value="weekly">Setiap Minggu</option>
                  <option value="monthly">Setiap Bulan</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="flex justify-end gap-3">
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
        >
          Batal
        </button>
        <button
          onClick={handleSaveSettings}
          disabled={loading}
          className="flex items-center gap-2 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-300"
        >
          <FiSave size={18} />
          {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
    </div>
  );
}