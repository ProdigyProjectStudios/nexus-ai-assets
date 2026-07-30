import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'client' | 'admin';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 size={40} className="text-orange-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user?.status === 'pending') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="glass-panel rounded-2xl p-8 max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center mx-auto mb-6">
            <Loader2 size={32} className="text-orange-500 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-white mb-3">Pending Approval</h2>
          <p className="text-gray-400 mb-6">
            Your account is awaiting admin approval. You'll receive access once approved.
          </p>
          <button
            onClick={() => {
              localStorage.removeItem('nexus_token');
              localStorage.removeItem('nexus_user');
              window.location.href = '/login';
            }}
            className="text-orange-400 hover:text-orange-300 text-sm font-medium transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (user?.status === 'rejected') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="glass-panel rounded-2xl p-8 max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto mb-6">
            <span className="text-red-500 text-2xl">✕</span>
          </div>
          <h2 className="text-xl font-bold text-white mb-3">Access Denied</h2>
          <p className="text-gray-400 mb-6">
            Your account request was not approved. Please contact support for assistance.
          </p>
          <button
            onClick={() => {
              localStorage.removeItem('nexus_token');
              localStorage.removeItem('nexus_user');
              window.location.href = '/login';
            }}
            className="text-orange-400 hover:text-orange-300 text-sm font-medium transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
