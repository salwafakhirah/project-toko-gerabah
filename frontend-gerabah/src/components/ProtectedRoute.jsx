// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCustomer } from '../contexts/CustomerContext';
import LoadingSpinner from './common/LoadingSpinner';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user: authUser, loading: authLoading } = useAuth();
  const { customer, loading: customerLoading } = useCustomer();

  const loading = authLoading || customerLoading;

  if (loading) {
    return <LoadingSpinner />;
  }

  // Cek apakah user sudah login sesuai role yang diminta
  if (allowedRoles.includes('admin') || allowedRoles.includes('kasir')) {
    if (!authUser) {
      return <Navigate to="/login" replace />;
    }
    if (!allowedRoles.includes(authUser.role)) {
      return <Navigate to="/products" replace />;
    }
  }

  if (allowedRoles.includes('customer')) {
    if (!customer) {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
}