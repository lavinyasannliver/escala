import { useState } from 'react';
import { Link } from 'react-router-dom';
import { updatePassword } from '../services/authService.js';

export default function NewPassword() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await updatePassword(password);
      setMessage({ type: 'success', text: 'Senha alterada!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  return (
    <main className="login">
      <form className="card" onSubmit={submit}>
        <h2>Criar nova senha</h2>
        <label>Nova senha<input type="password" minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {message && <p className={`alert ${message.type}`}>{message.text}</p>}
        <button>Salvar</button>
        <Link to="/">Ir para o início</Link>
      </form>
    </main>
  );
}
