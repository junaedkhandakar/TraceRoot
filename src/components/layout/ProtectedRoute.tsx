import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/domain';
import { LoadingSpinner } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner label="Verifying session..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="p-6">
        <Alert variant="error" title="Access Restricted">
          Your account role (<strong>{user.role}</strong>) does not have permission to view this
          section.
        </Alert>
      </div>
    );
  }

  return <>{children}</>;
}
