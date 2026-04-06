// src/routes/index.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '../pages/auth';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import AdminDashboard from '../pages/admin/Dashboard';
import KasirDashboard from '../pages/kasir/Dashboard';
import CustomerProducts from '../pages/customer/Products';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      
      {/* Admin Routes */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      
      {/* Kasir Routes */}
      <Route
        path="/kasir/*"
        element={
          <ProtectedRoute allowedRoles={['kasir']}>
            <KasirDashboard />
          </ProtectedRoute>
        }
      />
      
      {/* Customer Routes */}
      <Route
        path="/customer/*"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerProducts />
          </ProtectedRoute>
        }
      />
      
      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}