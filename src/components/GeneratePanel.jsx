import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { generateSchedule } from '../utils/scheduler.js';
import { addAssignments, removeAssignments } from '../services/scheduleService.js';
import { formatDate, today } from '../utils/dates.js';
import Modal from './Modal.jsx';

/** Gera a escala do mês: mostra a proposta e só grava depois da aprovação. */
export default function GeneratePanel({ data, busy, act, onClose }) {
  const { leads } = useAuth();
  const mine = data.ministries.filter((m) => leads(m.id));
  const [selected, setSelected] = useState(mine.map((m) => m.id));
  const [redo, setRedo] = useState(false);
  const [preview, setPreview] = useState(null);

  const simulate = () => {
    const roles = mine.filter((m) => selected.includes(m.id)).flatMap((m) => m.roles);
    const events = data.events.filter((e) => e.date >= today());
    const eventIds = new Set(events.map((e) => e.id));
    const roleIds = new Set(roles.map((r) => r.id));
    const removed = redo
      ? data.assignments.filter((a) => a.status === 'pending' && roleIds.has(a.role_id) && eventIds.has(a.event_id))
      : [];
    const kept = data.assignments.filter((a) => !removed.includes(a));
    // cultos passados do mês entram na contagem do rodízio
    const history = [...data.history, ...kept.filter((a) => !eventIds.has(a.event_id))];
    const result = generateSchedule({
      ...data, events, roles, history,
      assignments: kept.filter((a) => eventIds.has(a.event_id)),
    });
    setPreview({ ...result, removed: removed.map((a) => a.id) });
  };

  const save = async () => {
    const ok = await act(async () => {
      if (preview.removed.length) await removeAssignments(preview.removed);
      if (preview.additions.length) await addAssignments(preview.additions);
    });
    if (ok) onClose();
  };

  const toggle = (id) => {
    setPreview(null);
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  };

  const person = (id) => data.members.find((m) => m.id === id)?.name;
  const roleName = (id) => mine.flatMap((m) => m.roles).find((r) => r.id === id)?.name;

  return (
    <Modal title="Gerar escala do mês" onClose={onClose}>
      {mine.map((m) => (
        <label key={m.id} className="check">
          <input type="checkbox" checked={selected.includes(m.id)} onChange={() => toggle(m.id)} /> {m.name}
        </label>
      ))}
      <label className="check">
        <input type="checkbox" checked={redo} onChange={(e) => { setRedo(e.target.checked); setPreview(null); }} />
        Refazer também quem ainda não confirmou
      </label>
      <button onClick={simulate} disabled={!selected.length}>Ver proposta</button>

      {preview && (
        <>
          {data.events.filter((e) => e.date >= today()).map((event) => {
            const order = mine.flatMap((m) => m.roles.map((r) => r.id));
            const rows = preview.additions
              .filter((a) => a.event_id === event.id)
              .sort((a, b) => order.indexOf(a.role_id) - order.indexOf(b.role_id));
            const gaps = preview.gaps.filter((g) => g.event.id === event.id);
            if (!rows.length && !gaps.length) return null;
            return (
              <div key={event.id} className="proposal">
                <strong className="capitalize">{formatDate(event.date)} · {event.name}</strong>
                {rows.map((a) => <div key={a.role_id + a.profile_id}>{roleName(a.role_id)}: {person(a.profile_id)}</div>)}
                {gaps.map((g) => <div key={g.role.id} className="muted">⚠️ Falta {g.missing} em {g.role.name}</div>)}
              </div>
            );
          })}
          {!preview.additions.length && <p>Não há vagas que possam ser preenchidas.</p>}
          <button onClick={save} disabled={busy || (!preview.additions.length && !preview.removed.length)}>
            Salvar escala
          </button>
          <p className="muted">Depois de salvar, você pode ajustar cada culto manualmente.</p>
        </>
      )}
    </Modal>
  );
}
