import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCustomer } from '../../contexts/CustomerContext';
import { useState, useEffect } from 'react';
import { 
  FiHome, FiShoppingCart, FiPackage, FiUser, 
  FiLogOut, FiLogIn, FiInfo, FiMenu, FiX,
  FiGrid, FiTag, FiUsers, FiShoppingBag, FiSettings,
  FiBell, FiDollarSign, FiBarChart2, FiUserCheck,
  FiPlusCircle, FiList, FiEdit, FiTrash2, FiEye,
  FiUserPlus  // ← TAMBAHKAN
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../api/axios';

export default function Navbar() {
  const { user: authUser, logout: authLogout } = useAuth();
  const { customer, cartCount, logout: customerLogout, addToCart } = useCustomer();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  const isAdmin = authUser?.role === 'admin';
  const isKasir = authUser?.role === 'kasir';
  const isCustomer = !!customer;
  const loggedInUser = authUser || customer;

  useEffect(() => {
    if (isAdmin || isKasir) {
      fetchNotifications();
    }
  }, [isAdmin, isKasir]);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.data || []);
      setUnreadCount(response.data.data?.filter(n => !n.is_read).length || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleLogout = () => {
    if (isCustomer) {
      customerLogout();
      toast.success('Berhasil logout dari akun customer');
    } else {
      authLogout();
      toast.success('Berhasil logout');
    }
    navigate('/products');
    setIsMobileMenuOpen(false);
    setIsProfileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    if (isProfileMenuOpen) setIsProfileMenuOpen(false);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setIsProfileMenuOpen(false);
  };

  // ==========================================
  // FUNGSI-FUNGSI UNTUK SETIAP TOMBOL
  // ==========================================

  const handleViewCart = () => {
    if (!isCustomer) {
      toast.warning('Silakan login sebagai customer terlebih dahulu');
      return;
    }
    navigate('/customer/cart');
    closeMobileMenu();
  };

  const handleViewOrders = () => {
    if (!isCustomer) {
      toast.warning('Silakan login sebagai customer terlebih dahulu');
      return;
    }
    navigate('/customer/orders');
    closeMobileMenu();
  };

  const handleViewProfile = () => {
    if (isCustomer) {
      navigate('/customer/profile');
    } else if (isAdmin) {
      navigate('/admin/profile');
    } else if (isKasir) {
      navigate('/kasir/profile');
    }
    closeMobileMenu();
    setIsProfileMenuOpen(false);
  };

  const handleManageProducts = () => {
    if (!isAdmin) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/admin/products');
    closeMobileMenu();
  };

  const handleManageCategories = () => {
    if (!isAdmin) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/admin/categories');
    closeMobileMenu();
  };

  const handleManageCustomers = () => {
    if (!isAdmin) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/admin/customers');
    closeMobileMenu();
  };

  const handleManageUsers = () => {
    if (!isAdmin) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/admin/users');
    closeMobileMenu();
  };

  const handleViewAllTransactions = () => {
    if (!isAdmin) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/admin/transactions');
    closeMobileMenu();
  };

  const handleViewReports = () => {
    if (!isAdmin) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/admin/reports');
    closeMobileMenu();
  };

  const handleViewSettings = () => {
    if (!isAdmin) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/admin/settings');
    closeMobileMenu();
  };

  const handleNewTransaction = () => {
    if (!isKasir) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/kasir/transactions/new');
    closeMobileMenu();
  };

  const handleViewKasirTransactions = () => {
    if (!isKasir) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/kasir/transactions');
    closeMobileMenu();
  };

  const handleViewKasirProducts = () => {
    if (!isKasir) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/kasir/products');
    closeMobileMenu();
  };

  const handleViewKasirCustomers = () => {
    if (!isKasir) {
      toast.error('Anda tidak memiliki akses ke halaman ini');
      return;
    }
    navigate('/kasir/customers');
    closeMobileMenu();
  };

  const handleViewNotifications = () => {
    if (isAdmin) {
      navigate('/admin/notifications');
    } else if (isKasir) {
      navigate('/kasir/notifications');
    }
    closeMobileMenu();
    setIsProfileMenuOpen(false);
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success('Semua notifikasi telah dibaca');
    } catch (error) {
      toast.error('Gagal menandai notifikasi');
    }
  };

  const getMenuItems = () => {
    const items = [
      { label: 'Produk', icon: FiHome, onClick: () => navigate('/products'), show: true },
      { label: 'About Us', icon: FiInfo, onClick: () => navigate('/about'), show: true },
    ];

    if (isCustomer) {
      items.push(
        { label: 'Pesanan Saya', icon: FiPackage, onClick: handleViewOrders, show: true },
        { label: 'Keranjang', icon: FiShoppingCart, onClick: handleViewCart, show: true, badge: cartCount }
      );
    }

    if (isAdmin) {
      items.push(
        { label: 'Dashboard', icon: FiGrid, onClick: () => navigate('/admin/dashboard'), show: true, highlight: 'purple' },
        { label: 'Kelola Produk', icon: FiTag, onClick: handleManageProducts, show: true },
        { label: 'Kelola Kategori', icon: FiList, onClick: handleManageCategories, show: true },
        { label: 'Data Customer', icon: FiUsers, onClick: handleManageCustomers, show: true },
        { label: 'Kelola User', icon: FiUserCheck, onClick: handleManageUsers, show: true },
        { label: 'Semua Transaksi', icon: FiDollarSign, onClick: handleViewAllTransactions, show: true },
        { label: 'Laporan', icon: FiBarChart2, onClick: handleViewReports, show: true },
        { label: 'Notifikasi', icon: FiBell, onClick: handleViewNotifications, show: true, badge: unreadCount },
        { label: 'Pengaturan', icon: FiSettings, onClick: handleViewSettings, show: true }
      );
    }

    if (isKasir) {
      items.push(
        { label: 'Dashboard', icon: FiGrid, onClick: () => navigate('/kasir/dashboard'), show: true, highlight: 'green' },
        { label: 'Transaksi Baru', icon: FiPlusCircle, onClick: handleNewTransaction, show: true },
        { label: 'Riwayat Transaksi', icon: FiList, onClick: handleViewKasirTransactions, show: true },
        { label: 'Lihat Produk', icon: FiTag, onClick: handleViewKasirProducts, show: true },
        { label: 'Data Customer', icon: FiUsers, onClick: handleViewKasirCustomers, show: true },
        { label: 'Notifikasi', icon: FiBell, onClick: handleViewNotifications, show: true, badge: unreadCount }
      );
    }

    return items;
  };

  const menuItems = getMenuItems();

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/products" className="flex items-center gap-2" onClick={closeMobileMenu}>
            <span className="text-2xl">🏺</span>
            <span className="font-bold text-xl text-orange-600 hidden sm:block">
              Griya Gerabah
            </span>
          </Link>

          {/* Desktop Menu - Tengah */}
          <div className="hidden lg:flex items-center gap-1 overflow-x-auto max-w-[60%] px-2">
            {menuItems.map((item, index) => item.show && (
              <button
                key={index}
                onClick={item.onClick}
                className={`flex items-center gap-1 px-3 py-2 text-sm whitespace-nowrap rounded-lg transition-colors ${
                  item.highlight === 'purple' 
                    ? 'text-purple-600 hover:bg-purple-50 font-medium' 
                    : item.highlight === 'green'
                    ? 'text-green-600 hover:bg-green-50 font-medium'
                    : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
                }`}
              >
                <item.icon size={16} />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="ml-1 bg-orange-600 text-white text-xs px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Desktop Menu - Kanan (User & Login) - DITAMBAH TOMBOL DAFTAR */}
          <div className="hidden lg:flex items-center gap-3">
            {loggedInUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <FiUser className="text-orange-600" size={16} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-700">{loggedInUser.username}</p>
                    <p className="text-xs text-gray-500">
                      {isAdmin ? 'Admin' : isKasir ? 'Kasir' : 'Customer'}
                    </p>
                  </div>
                </button>

                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <button onClick={handleViewProfile} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2">
                      <FiUser size={16} /> Profile Saya
                    </button>
                    {isCustomer && (
                      <>
                        <button onClick={handleViewOrders} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2">
                          <FiPackage size={16} /> Pesanan Saya
                        </button>
                        <button onClick={handleViewCart} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2">
                          <FiShoppingCart size={16} /> Keranjang
                          {cartCount > 0 && <span className="ml-auto bg-orange-600 text-white text-xs px-2 py-0.5 rounded-full">{cartCount}</span>}
                        </button>
                      </>
                    )}
                    {(isAdmin || isKasir) && (
                      <>
                        <button onClick={handleViewNotifications} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 flex items-center gap-2">
                          <FiBell size={16} /> Notifikasi
                          {unreadCount > 0 && <span className="ml-auto bg-orange-600 text-white text-xs px-2 py-0.5 rounded-full">{unreadCount} baru</span>}
                        </button>
                        {unreadCount > 0 && (
                          <button onClick={handleMarkAllNotificationsRead} className="w-full text-left px-4 py-2 text-xs text-gray-500 hover:bg-gray-50">
                            Tandai semua dibaca
                          </button>
                        )}
                      </>
                    )}
                    <hr className="my-1 border-gray-200" />
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                      <FiLogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // 🔥 TOMBOL DAFTAR DAN LOGIN 🔥
              <>
                <button
                  onClick={() => navigate('/register')}
                  className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <FiUserPlus size={18} />
                  <span>Daftar</span>
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <FiLogIn size={18} />
                  <span>Login</span>
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="lg:hidden p-2 text-gray-600 hover:text-orange-600 transition-colors"
          >
            {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-gray-200 space-y-2 max-h-[80vh] overflow-y-auto">
            {menuItems.map((item, index) => item.show && (
              <button
                key={index}
                onClick={item.onClick}
                className="w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors text-gray-700 hover:bg-orange-50 hover:text-orange-600"
              >
                <item.icon size={18} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge > 0 && <span className="bg-orange-600 text-white text-xs px-2 py-1 rounded-full">{item.badge}</span>}
              </button>
            ))}

            <div className="border-t border-gray-200 my-2"></div>

            {loggedInUser ? (
              <>
                <button onClick={handleViewProfile} className="w-full flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-orange-50 rounded-lg">
                  <FiUser size={18} /> Profile
                </button>
                {isCustomer && (
                  <button onClick={handleViewCart} className="w-full flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-orange-50 rounded-lg">
                    <FiShoppingCart size={18} /> Keranjang
                    {cartCount > 0 && <span className="ml-auto bg-orange-600 text-white text-xs px-2 py-1 rounded-full">{cartCount}</span>}
                  </button>
                )}
                {(isAdmin || isKasir) && (
                  <button onClick={handleViewNotifications} className="w-full flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-orange-50 rounded-lg">
                    <FiBell size={18} /> Notifikasi
                    {unreadCount > 0 && <span className="ml-auto bg-orange-600 text-white text-xs px-2 py-1 rounded-full">{unreadCount}</span>}
                  </button>
                )}
                <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg">
                  <FiLogOut size={18} /> Logout
                </button>
              </>
            ) : (
              // 🔥 TOMBOL DAFTAR DAN LOGIN DI MOBILE 🔥
              <>
                <button
                  onClick={() => navigate('/register')}
                  className="w-full flex items-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <FiUserPlus size={18} />
                  <span>Daftar Akun Baru</span>
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full flex items-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
                >
                  <FiLogIn size={18} />
                  <span>Login</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}