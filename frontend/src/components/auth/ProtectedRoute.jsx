import { Navigate, useLocation } from 'react-router-dom';
import { getRoleHomePath, useAuth } from '../../context/authConfig';

/**
 * Guards private routes by checking authentication and allowed roles.
 */
export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return children;
}
