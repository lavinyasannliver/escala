import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { signOut } from '../services/authService.js';
import PublicSchedule from '../pages/PublicSchedule.jsx';

export default function ProtectedRoute({ adminOnly = false }) {
  const { session, profile, loading, error, isAdmin } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <p className="center">Carregando…</p>;
  // Sem login, a página inicial mostra as escalas só para leitura
  if (!session) return pathname === '/' ? <PublicSchedule /> : <Navigate to="/entrar" replace />;
  if (!profile) {
    return (
      <div className="container center">
        <h2>Cadastro não encontrado</h2>
        <p>{error || 'Peça ao administrador para cadastrar o seu e-mail.'}</p>
        <button onClick={() => signOut()}>Sair</button>
      </div>
    );
  }
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}
