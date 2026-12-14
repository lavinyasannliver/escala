import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, formatTime } from '../utils/dates.js';

export default function AssignmentCard({ assignment, event, role, color, busy, onRespond }) {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');

  return (
    <article className="card stripe" style={{ borderColor: color }}>
      <Link to={`/culto/${event.id}`}><strong>{event.name}</strong></Link>
      <p className="capitalize">{formatDate(event.date)} às {formatTime(event.start_time)} · {role.name}</p>

      {assignment.status === 'confirmed' && <span className="badge confirmed">Presença confirmada</span>}
      {assignment.status === 'declined' && <span className="badge declined">Substituição pedida</span>}

      {declining ? (
        <form onSubmit={(e) => { e.preventDefault(); onRespond('declined', reason); setDeclining(false); }}>
          <label>
            Por que você precisa de substituto?
            <input value={reason} onChange={(e) => setReason(e.target.value)} required />
          </label>
          <div className="row">
            <button disabled={busy}>Enviar pedido</button>
            <button type="button" className="ghost" onClick={() => setDeclining(false)}>Voltar</button>
          </div>
        </form>
      ) : (
        <div className="row">
          {assignment.status !== 'confirmed' && (
            <button disabled={busy} onClick={() => onRespond('confirmed')}>Confirmar presença</button>
          )}
          {assignment.status !== 'declined' && (
            <button className="ghost" disabled={busy} onClick={() => setDeclining(true)}>Não posso ir</button>
          )}
        </div>
      )}
    </article>
  );
}
