import { Link, useNavigate } from 'react-router-dom';
import { useCustomer } from '../../contexts/CustomerContext';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FiHome, FiShoppingCart, FiPackage, FiUser, 
  FiLogOut, FiLogIn, FiInfo, FiMenu, FiX
} from 'react-icons/fi';
import { useState } from 'react';

export default function CustomerNavbar() {
  const { customer, cartCount, logout: customerLogout } = useCustomer();
  const { user: authUser, logout: authLogout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const isCustomer = !!customer;
  const isAdmin = authUser?.role === 'admin';
  const isKasir = authUser?.role === 'kasir';
  const loggedInUser = customer || authUser;

  const handleLogout = () => {
    if (isCustomer) {
      customerLogout();
    } else {
      authLogout();
    }
    navigate('/products');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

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
          <div className="hidden md:flex items-center gap-6">
            {/* Produk */}
            <Link 
              to="/products" 
              className="flex items-center gap-1 text-gray-700 hover:text-orange-600 transition-colors"
            >
              <FiHome size={18} />
              <span>Produk</span>
            </Link>

            {/* About Us */}
            <Link 
              to="/about" 
              className="flex items-center gap-1 text-gray-700 hover:text-orange-600 transition-colors"
            >
              <FiInfo size={18} />
              <span>About Us</span>
            </Link>

            {/* Menu Customer (hanya jika login sebagai customer) */}
            {isCustomer && (
              <>
                <Link 
                  to="/customer/orders" 
                  className="flex items-center gap-1 text-gray-700 hover:text-orange-600 transition-colors"
                >
                  <FiPackage size={18} />
                  <span>Pesanan</span>
                </Link>
                <Link 
                  to="/customer/cart" 
                  className="flex items-center gap-1 text-gray-700 hover:text-orange-600 transition-colors relative"
                >
                  <FiShoppingCart size={18} />
                  <span>Keranjang</span>
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* Menu Admin (jika login sebagai admin) */}
            {isAdmin && (
              <Link 
                to="/admin/dashboard" 
                className="flex items-center gap-1 text-purple-600 hover:text-purple-800 font-medium"
              >
                <span>👑</span> Dashboard Admin
              </Link>
            )}

            {/* Menu Kasir (jika login sebagai kasir) */}
            {isKasir && (
              <Link 
                to="/kasir/dashboard" 
                className="flex items-center gap-1 text-green-600 hover:text-green-800 font-medium"
              >
                <span>👤</span> Dashboard Kasir
              </Link>
            )}
          </div>

          {/* Desktop Menu - Kanan (User & Login/Logout) */}
          <div className="hidden md:flex items-center gap-4">
            {loggedInUser ? (
              <>
                <Link 
                  to={isCustomer ? "/customer/profile" : 
                       isAdmin ? "/admin/profile" : "/kasir/profile"}
                  className="flex items-center gap-2 text-gray-700 hover:text-orange-600"
                >
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <FiUser size={16} />
                  </div>
                  <span className="hidden lg:inline">{loggedInUser.username}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <FiLogOut size={18} />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
              >
                <FiLogIn size={18} />
                <span className="hidden lg:inline">Login</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 text-gray-600 hover:text-orange-600 transition-colors"
          >
            {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu (Dropdown) */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 space-y-2">
            {/* Produk */}
            <Link 
              to="/products" 
              className="block px-4 py-2 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
              onClick={closeMobileMenu}
            >
              <FiHome className="inline mr-2" size={16} />
              Produk
            </Link>

            {/* About Us */}
            <Link 
              to="/about" 
              className="block px-4 py-2 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
              onClick={closeMobileMenu}
            >
              <FiInfo className="inline mr-2" size={16} />
              About Us
            </Link>

            {/* Menu Customer */}
            {isCustomer && (
              <>
                <Link 
                  to="/customer/orders" 
                  className="block px-4 py-2 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                  onClick={closeMobileMenu}
                >
                  <FiPackage className="inline mr-2" size={16} />
                  Pesanan
                </Link>
                <Link 
                  to="/customer/cart" 
                  className="block px-4 py-2 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors relative"
                  onClick={closeMobileMenu}
                >
                  <FiShoppingCart className="inline mr-2" size={16} />
                  Keranjang
                  {cartCount > 0 && (
                    <span className="ml-2 bg-orange-600 text-white text-xs px-2 py-1 rounded-full">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            {/* Menu Admin */}
            {isAdmin && (
              <Link 
                to="/admin/dashboard" 
                className="block px-4 py-2 text-purple-600 hover:bg-purple-50 rounded-lg font-medium"
                onClick={closeMobileMenu}
              >
                👑 Dashboard Admin
              </Link>
            )}

            {/* Menu Kasir */}
            {isKasir && (
              <Link 
                to="/kasir/dashboard" 
                className="block px-4 py-2 text-green-600 hover:bg-green-50 rounded-lg font-medium"
                onClick={closeMobileMenu}
              >
                👤 Dashboard Kasir
              </Link>
            )}

            {/* Divider */}
            {(loggedInUser || !loggedInUser) && (
              <div className="border-t border-gray-200 my-2"></div>
            )}

            {/* User Menu Mobile */}
            {loggedInUser ? (
              <>
                <Link 
                  to={isCustomer ? "/customer/profile" : 
                       isAdmin ? "/admin/profile" : "/kasir/profile"}
                  className="block px-4 py-2 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                  onClick={closeMobileMenu}
                >
                  <FiUser className="inline mr-2" size={16} />
                  Profile ({loggedInUser.username})
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    closeMobileMenu();
                  }}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <FiLogOut className="inline mr-2" size={16} />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="block px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-center"
                onClick={closeMobileMenu}
              >
                <FiLogIn className="inline mr-2" size={16} />
                Login
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}