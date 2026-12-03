import { Navigate, useLocation } from 'react-router-dom';
import { usePublic } from '../context/PublicContext';
// Este filtro mejora la navegación; el servidor vuelve a validar cada operación protegida.
export default function AdminGuard({ children }) {
  const { user } = usePublic();
  const location = useLocation();
  const isOperatorTicketRoute =
    location.pathname === '/tickets' || location.pathname.startsWith('/tickets/');
  const canAccess = user?.role === 'admin' || (user?.role === 'operario' && isOperatorTicketRoute);
  if (user?.role === 'operario' && !isOperatorTicketRoute) {
    return <Navigate to="/tickets" replace />;
  }
  return canAccess ? (
    children
  ) : (
    <Navigate to={`/web/login?next=${encodeURIComponent(location.pathname)}`} replace />
  );
}
