import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  FiHome, 
  FiPackage, 
  FiShoppingCart, 
  FiUsers, 
  FiTag,
  FiBarChart2 
} from 'react-icons/fi';

export default function Sidebar({ isOpen, onClose }) {
  const { isAdmin } = useAuth();

  const adminMenu = [
    { path: '/admin/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/admin/products', icon: FiPackage, label: 'Produk' },
    { path: '/admin/categories', icon: FiTag, label: 'Kategori' },
    { path: '/admin/users', icon: FiUsers, label: 'Users' },
    { path: '/admin/reports', icon: FiBarChart2, label: 'Laporan' },
  ];

  const kasirMenu = [
    { path: '/kasir/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/kasir/transactions', icon: FiShoppingCart, label: 'Transaksi' },
    { path: '/kasir/products', icon: FiPackage, label: 'Produk' },
  ];

  const menuItems = isAdmin ? adminMenu : kasirMenu;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-16 left-0 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 
        transition-all duration-300 z-50
        ${isOpen ? 'w-64' : 'w-20'}
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <nav className="p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `
                    flex items-center p-3 rounded-lg transition-colors
                    ${isOpen ? 'justify-start' : 'justify-center'}
                    ${isActive 
                      ? 'bg-terracotta-50 text-terracotta-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                >
                  <item.icon size={20} />
                  {isOpen && <span className="ml-3">{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}