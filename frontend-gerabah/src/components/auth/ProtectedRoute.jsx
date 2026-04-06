// src/components/auth/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, user, loading } = useAuth();
  
  console.log('🛡️ [ProtectedRoute] Checking access:', {
    isAuthenticated,
    userRole: user?.role,
    allowedRoles,
    loading
  });
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-500">Memeriksa sesi...</p>
        </div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    console.log('🛡️ [ProtectedRoute] Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    console.log('🛡️ [ProtectedRoute] Role not allowed, redirecting');
    return <Navigate to="/" replace />;
  }
  
  console.log('🛡️ [ProtectedRoute] Access granted');
  return children;
}