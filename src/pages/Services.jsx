import { useAsync } from '../hooks/useAsync.js';
import { createEvent, deleteTemplate, listTemplates, saveTemplate } from '../services/eventService.js';
import { formatTime, today, WEEKDAYS } from '../utils/dates.js';
import Feedback from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function Services() {
  const { data, error, busy, act } = useAsync(listTemplates, []);

  const submit = (action) => async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const v = Object.fromEntries(new FormData(form));
    if (await act(() => action({ ...v, duration_min: Number(v.duration_min) }))) form.reset();
  };

  const timeFields = (
    <>
      <label>Horário<input type="time" name="start_time" required /></label>
      <label>Duração (minutos)<input type="number" name="duration_min" min="15" defaultValue="120" required /></label>
    </>
  );

  return (
    <>
      <PageHeader eyebrow="Programação" title="Cultos e eventos" subtitle="Cultos fixos da semana e datas especiais." />
      <Feedback error={error} loading={!data} />

      {data?.map((t) => (
        <div key={t.id} className="card row between">
          <span><strong>{t.name}</strong><br />{WEEKDAYS[t.weekday]} às {formatTime(t.start_time)}</span>
          <button className="ghost" disabled={busy} onClick={() => {
            if (window.confirm(`Excluir o culto fixo "${t.name}"? Os cultos já criados permanecem.`)) act(() => deleteTemplate(t.id));
          }}>Excluir</button>
        </div>
      ))}

      <form className="card" onSubmit={submit((v) => saveTemplate({ ...v, weekday: Number(v.weekday) }))}>
        <h3>Novo culto fixo</h3>
        <label>Nome<input name="name" required /></label>
        <label>
          Dia da semana
          <select name="weekday">{WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select>
        </label>
        {timeFields}
        <button disabled={busy}>Cadastrar</button>
      </form>

      <form className="card" onSubmit={submit(createEvent)}>
        <h3>Novo evento especial</h3>
        <label>Nome<input name="name" required /></label>
        <label>Data<input type="date" name="date" min={today()} required /></label>
        {timeFields}
        <button disabled={busy}>Adicionar ao calendário</button>
      </form>
    </>
  );
}
