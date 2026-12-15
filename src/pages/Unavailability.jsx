import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { addUnavailability, listUnavailability, removeUnavailability } from '../services/unavailabilityService.js';
import { formatDate, today } from '../utils/dates.js';
import Feedback from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function Unavailability() {
  const { profile } = useAuth();
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const { data, error, busy, act } = useAsync(async () => {
    const all = await listUnavailability(today(), '2999-12-31');
    return all.filter((u) => u.profile_id === profile.id);
  }, [profile.id]);

  const submit = async (e) => {
    e.preventDefault();
    if (data.some((u) => u.date === date)) return;
    if (await act(() => addUnavailability(profile.id, date, reason))) {
      setDate('');
      setReason('');
    }
  };

  return (
    <>
      <PageHeader eyebrow="Disponibilidade" title="Ausências" subtitle="Avise as datas em que você não pode servir." />
      <form className="card" onSubmit={submit}>
        <label>Data<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} required /></label>
        <label>Motivo (opcional)<input value={reason} onChange={(e) => setReason(e.target.value)} /></label>
        <button disabled={busy || !data}>Informar ausência</button>
      </form>
      <Feedback error={error} loading={!data} />
      {data?.map((u) => (
        <div key={u.id} className="card row between">
          <span><span className="capitalize">{formatDate(u.date)}</span>{u.reason && ` — ${u.reason}`}</span>
          <button className="ghost" disabled={busy} onClick={() => act(() => removeUnavailability(u.id))}>Remover</button>
        </div>
      ))}
    </>
  );
}
