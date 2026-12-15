import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { signOut } from '../services/authService.js';

export default function ProtectedRoute({ adminOnly = false }) {
  const { session, profile, loading, error, isAdmin } = useAuth();

  if (loading) return <p className="center">Carregando…</p>;
  if (!session) return <Navigate to="/entrar" replace />;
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
