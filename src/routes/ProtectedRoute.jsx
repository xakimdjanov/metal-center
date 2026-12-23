import { Navigate, useLocation } from 'react-router-dom';
import SetPassword from '../pages/auth/SetPassword';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user.mustChangePassword) return <SetPassword />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
