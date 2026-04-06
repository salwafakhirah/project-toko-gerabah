import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CustomerProvider } from './contexts/CustomerContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Layouts
import MainLayout from './layouts/MainLayout';
import CustomerLayout from './layouts/CustomerLayout';

// Components
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// ==========================================
// AUTH PAGES
// ==========================================
import Login from './pages/auth/Login';

// ==========================================
// CUSTOMER PAGES
// ==========================================
import CustomerDashboard from './pages/customer/Dashboard';
import CustomerProducts from './pages/customer/Products';
import CustomerCart from './pages/customer/Cart';
import CustomerOrders from './pages/customer/Orders';
import CustomerOrderDetail from './pages/customer/OrderDetail';
import CustomerProfile from './pages/customer/Profile';
import CustomerRegister from './pages/customer/Register';

// ==========================================
// ADMIN PAGES
// ==========================================
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminCategories from './pages/admin/Categories';
import AdminCustomers from './pages/admin/Customers';
import AdminUsers from './pages/admin/Users';
import AdminTransactions from './pages/admin/Transactions';
import AdminTransactionDetail from './pages/admin/TransactionDetail';
import AdminProfile from './pages/admin/Profile';
import AdminNotifications from './pages/admin/Notifications';
import AdminSettings from './pages/admin/Settings';
import AdminReports from './pages/admin/Reports';

// ==========================================
// KASIR PAGES
// ==========================================
import KasirDashboard from './pages/kasir/Dashboard';
import KasirTransactions from './pages/kasir/Transactions';
import KasirTransactionDetail from './pages/kasir/TransactionDetail';
import KasirProducts from './pages/kasir/Products';
import NewTransaction from './pages/kasir/NewTransaction';
import KasirProfile from './pages/kasir/Profile';
import KasirNotifications from './pages/kasir/Notifications';
import KasirCustomers from './pages/kasir/Customers';

// ==========================================
// PUBLIC PAGES
// ==========================================
import About from './pages/public/About';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CustomerProvider>
          {/* Navbar untuk semua halaman */}
          <Navbar />
          
          <ToastContainer 
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
          
          <Routes>
            {/* ==========================================
                PUBLIC ROUTES
            ========================================== */}
            <Route path="/" element={<Navigate to="/products" replace />} />
            <Route path="/products" element={<CustomerProducts />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<CustomerRegister />} />
            <Route path="/about" element={<About />} />

            {/* ==========================================
                CUSTOMER ROUTES (PROTECTED)
            ========================================== */}
            <Route path="/customer" element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/customer/dashboard" replace />} />
              <Route path="dashboard" element={<CustomerDashboard />} />
              <Route path="products" element={<CustomerProducts />} />
              <Route path="cart" element={<CustomerCart />} />
              <Route path="orders" element={<CustomerOrders />} />
              <Route path="orders/:id" element={<CustomerOrderDetail />} />
              <Route path="profile" element={<CustomerProfile />} />
            </Route>

            {/* ==========================================
                ADMIN ROUTES (PROTECTED)
            ========================================== */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              
              {/* Dashboard */}
              <Route path="dashboard" element={<AdminDashboard />} />
              
              {/* Manajemen Produk */}
              <Route path="products" element={<AdminProducts />} />
              <Route path="products/new" element={<AdminProducts />} />
              <Route path="products/edit/:id" element={<AdminProducts />} />
              
              {/* Manajemen Kategori */}
              <Route path="categories" element={<AdminCategories />} />
              <Route path="categories/new" element={<AdminCategories />} />
              <Route path="categories/edit/:id" element={<AdminCategories />} />
              
              {/* Manajemen Customer */}
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="customers/:id" element={<AdminCustomers />} />
              
              {/* Manajemen User */}
              <Route path="users" element={<AdminUsers />} />
              <Route path="users/new" element={<AdminUsers />} />
              <Route path="users/edit/:id" element={<AdminUsers />} />
              
              {/* Transaksi */}
              <Route path="transactions" element={<AdminTransactions />} />
              <Route path="transactions/:id" element={<AdminTransactionDetail />} />
              
              {/* Laporan */}
              <Route path="reports" element={<AdminReports />} />
              <Route path="reports/daily" element={<AdminReports />} />
              <Route path="reports/monthly" element={<AdminReports />} />
              <Route path="reports/yearly" element={<AdminReports />} />
              
              {/* Notifikasi */}
              <Route path="notifications" element={<AdminNotifications />} />
              
              {/* Profile */}
              <Route path="profile" element={<AdminProfile />} />
              
              {/* Pengaturan */}
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            {/* ==========================================
                KASIR ROUTES (PROTECTED)
            ========================================== */}
            <Route path="/kasir" element={
              <ProtectedRoute allowedRoles={['kasir']}>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/kasir/dashboard" replace />} />
              
              {/* Dashboard */}
              <Route path="dashboard" element={<KasirDashboard />} />
              
              {/* Transaksi */}
              <Route path="transactions" element={<KasirTransactions />} />
              <Route path="transactions/new" element={<NewTransaction />} />
              <Route path="transactions/:id" element={<KasirTransactionDetail />} />
              
              {/* Produk */}
              <Route path="products" element={<KasirProducts />} />
              
              {/* Customer */}
              <Route path="customers" element={<KasirCustomers />} />
              
              {/* Notifikasi */}
              <Route path="notifications" element={<KasirNotifications />} />
              
              {/* Profile */}
              <Route path="profile" element={<KasirProfile />} />
            </Route>

            {/* ==========================================
                404 NOT FOUND
            ========================================== */}
            <Route path="*" element={<Navigate to="/products" replace />} />
          </Routes>
        </CustomerProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;