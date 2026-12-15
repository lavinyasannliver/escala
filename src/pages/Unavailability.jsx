import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listMembers } from '../services/memberService.js';
import { addUnavailability, listUnavailability, removeUnavailability } from '../services/unavailabilityService.js';
import { formatDate, today } from '../utils/dates.js';
import Feedback from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function Unavailability() {
  const { profile, isAdmin } = useAuth();
  const [chosen, setChosen] = useState('');
  const personId = isAdmin ? chosen : profile.id;
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const { data, error, busy, act } = useAsync(async () => {
    const [all, members] = await Promise.all([listUnavailability(today(), '2999-12-31'), listMembers()]);
    return { members, absences: isAdmin ? all : all.filter((u) => u.profile_id === profile.id) };
  }, [profile.id, isAdmin]);

  const submit = async (e) => {
    e.preventDefault();
    if (data.absences.some((u) => u.profile_id === personId && u.date === date)) return;
    if (await act(() => addUnavailability(personId, date, reason))) {
      setDate('');
      setReason('');
    }
  };

  return (
    <>
      <PageHeader eyebrow="Disponibilidade" title="Ausências" subtitle="Anote quem não pode servir em cada data." />
      <form className="card" onSubmit={submit}>
        {isAdmin && (
          <label>
            Pessoa
            <select value={chosen} onChange={(e) => setChosen(e.target.value)} required>
              <option value="">Selecionar pessoa</option>
              {data?.members.filter((m) => m.active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
        )}
        <label>Data<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <label>Motivo (opcional)<input value={reason} onChange={(e) => setReason(e.target.value)} /></label>
        <button disabled={busy || !data}>Salvar ausência</button>
      </form>
      <Feedback error={error} loading={!data} />
      {data?.absences.map((u) => (
        <div key={u.id} className="card row between">
          <span>
            <strong>{data.members.find((m) => m.id === u.profile_id)?.name}</strong><br />
            <span className="capitalize">{formatDate(u.date)}</span>{u.reason && ` — ${u.reason}`}
          </span>
          <button className="ghost" disabled={busy} onClick={() => act(() => removeUnavailability(u.id))}>Remover</button>
        </div>
      ))}
    </>
  );
}
