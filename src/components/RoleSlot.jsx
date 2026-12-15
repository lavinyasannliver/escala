import { X } from 'lucide-react';

const STATUS = { pending: 'Aguardando', confirmed: 'Confirmado' };

/** Uma linha por vaga: função à esquerda, pessoa à direita. */
export default function RoleSlot({ role, assigned, options, canEdit, busy, onChange, onRemove }) {
  const active = assigned.filter((a) => a.status !== 'declined');
  const declined = assigned.filter((a) => a.status === 'declined');
  const rows = Math.max(role.quantity, active.length);

  return (
    <>
      {Array.from({ length: rows }, (_, i) => {
        const current = active[i];
        const label = rows > 1 ? `${role.name} ${i + 1}` : role.name;
        return (
          <div key={current?.id ?? `empty${i}`} className="slot">
            <span>
              {label}
              {current && <small className={`badge ${current.status}`}>{STATUS[current.status]}</small>}
            </span>
            {canEdit ? (
              <select value={current?.profile_id ?? ''} disabled={busy} aria-label={label}
                onChange={(e) => onChange(current, e.target.value)}>
                <option value="">Selecionar pessoa</option>
                {current && <option value={current.profile_id}>{current.name}</option>}
                {options.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            ) : (
              <strong>{current?.name ?? '—'}</strong>
            )}
          </div>
        );
      })}
      {declined.map((a) => (
        <div key={a.id} className="alert error declined-row">
          <span>{a.name} pediu substituição em {role.name}{a.decline_reason && `: ${a.decline_reason}`}</span>
          {canEdit && (
            <button className="ghost" disabled={busy} onClick={() => onRemove(a.id)} aria-label="Dispensar pedido">
              <X size={16} />
            </button>
          )}
        </div>
      ))}
    </>
  );
}
