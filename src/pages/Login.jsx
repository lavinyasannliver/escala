import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, LogIn } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';
import { signIn, signUp, resetPassword } from '../services/authService.js';
import { enterDemo, hasDatabase } from '../services/supabaseClient.js';
import Brand from '../components/Brand.jsx';

const MODES = {
  login: {
    title: 'Boas-vindas',
    subtitle: 'Entre para acessar as escalas da sua comunidade.',
    button: 'Entrar',
    action: (email, password) => signIn(email, password),
  },
  signup: {
    title: 'Primeiro acesso',
    subtitle: 'Use o e-mail cadastrado pela sua igreja.',
    button: 'Criar senha',
    action: (email, password) => signUp(email, password),
    done: 'Enviamos um link de confirmação para o seu e-mail.',
  },
  reset: {
    title: 'Recuperar senha',
    subtitle: 'Vamos enviar um link para o seu e-mail.',
    button: 'Enviar link',
    action: (email) => resetPassword(email),
    done: 'Se o e-mail existir, você receberá um link para criar outra senha.',
  },
};

export default function Login() {
  const { session } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/" replace />;

  const current = MODES[mode];

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      await current.action(email.trim().toLowerCase(), password);
      if (current.done) setMessage({ type: 'success', text: current.done });
    } catch (err) {
      const text = err.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : err.message;
      setMessage({ type: 'error', text });
    } finally {
      setBusy(false);
    }
  };

  const go = (next) => { setMode(next); setMessage(null); };

  return (
    <main className="login">
      <section className="hero">
        <Brand />
        <div>
          <p className="eyebrow">● Servir juntos, com propósito</p>
          <h1>Uma comunidade.<br /><em>Muitos dons.</em></h1>
          <p className="lead">Organize as escalas da sua igreja com cuidado, clareza e equilíbrio.</p>
          <div className="legend">
            <span><i className="dot" style={{ background: '#7c66c4' }} />Louvor</span>
            <span><i className="dot" style={{ background: '#268a84' }} />Som e mídia</span>
            <span><i className="dot" style={{ background: '#c07a45' }} />Pregação</span>
          </div>
          <blockquote>
            “Sirvam uns aos outros, cada um conforme o dom que recebeu.”
            <cite>1 Pedro 4:10</cite>
          </blockquote>
        </div>
        <small className="hero-footer">Feito para servir melhor · Escalas da comunidade</small>
      </section>

      <form className="card login-card" onSubmit={submit}>
        <span className="icon-box"><LogIn size={24} /></span>
        <h2>{current.title}</h2>
        <p className="muted">{current.subtitle}</p>
        <label>E-mail<input type="email" autoComplete="email" placeholder="voce@igreja.com.br" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        {mode !== 'reset' && (
          <label>
            Senha
            <input type="password" minLength={6} placeholder="Sua senha" value={password} onChange={(e) => setPassword(e.target.value)} required
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
          </label>
        )}
        {message && <p className={`alert ${message.type}`}>{message.text}</p>}
        <button className="wide" disabled={busy || !hasDatabase}>
          {busy ? 'Aguarde…' : current.button} <ArrowRight size={18} />
        </button>
        {!hasDatabase && <small className="muted">A autenticação será habilitada após a conexão do banco de dados.</small>}

        {mode === 'login' ? (
          <div className="login-links">
            <button type="button" className="link" onClick={() => go('signup')}>Primeiro acesso</button>
            <button type="button" className="link" onClick={() => go('reset')}>Esqueci minha senha</button>
          </div>
        ) : (
          <button type="button" className="link" onClick={() => go('login')}>Voltar</button>
        )}

        <div className="divider">ou</div>
        <button type="button" className="ghost wide" onClick={enterDemo}>
          Explorar demonstração <ArrowRight size={18} />
        </button>
        <small className="muted">Sem cadastro real. Os dados da demonstração são temporários.</small>
      </form>
    </main>
  );
}
