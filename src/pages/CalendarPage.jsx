import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useMonthData } from '../hooks/useMonthData.js';
import { createMonthEvents } from '../services/eventService.js';
import { findConflicts } from '../utils/conflicts.js';
import { currentMonth, formatDate, formatTime, monthLabel, monthRange } from '../utils/dates.js';
import { exportPdf } from '../utils/pdf.js';
import Calendar from '../components/Calendar.jsx';
import ConflictAlert from '../components/ConflictAlert.jsx';
import Feedback from '../components/Feedback.jsx';
import GeneratePanel from '../components/GeneratePanel.jsx';
import MonthNav from '../components/MonthNav.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function CalendarPage() {
  const { isLeader } = useAuth();
  const [params, setParams] = useSearchParams();
  const month = params.get('mes') ?? currentMonth();
  const [selected, setSelected] = useState(null);
  const [generating, setGenerating] = useState(false);
  const { data, error, busy, act } = useMonthData(month);

  const changeMonth = (next) => { setSelected(null); setParams({ mes: next }); };

  const ministriesOf = (event) => {
    const roleIds = new Set(data.assignments
      .filter((a) => a.event_id === event.id && a.status !== 'declined')
      .map((a) => a.role_id));
    return data.ministries.filter((m) => m.roles.some((r) => roleIds.has(r.id)));
  };

  const shown = data?.events.filter((e) => !selected || e.date === selected) ?? [];

  return (
    <>
      <PageHeader eyebrow="Visão do mês" title="Calendário" subtitle="Toque em um dia para ver os cultos." />
      <MonthNav month={month} onChange={changeMonth} />
      <Feedback error={error} loading={!data} />
      {data && (
        <>
          <Calendar
            month={month}
            events={data.events}
            colorsFor={(e) => ministriesOf(e).map((m) => m.color)}
            selected={selected}
            onSelect={setSelected}
          />
          <div className="legend">
            {data.ministries.map((m) => <span key={m.id}><i style={{ background: m.color }} />{m.name}</span>)}
          </div>

          <div className="row">
            {isLeader && (
              <>
                <button disabled={busy} onClick={() => act(() => createMonthEvents(monthRange(month).from))}>
                  Criar cultos do mês
                </button>
                <button disabled={!data.events.length} onClick={() => setGenerating(true)}>Gerar escala</button>
              </>
            )}
            <button className="ghost" disabled={!data.events.length}
              onClick={() => exportPdf(`Escalas de ${monthLabel(month)}`, data.events, data)}>
              Exportar PDF
            </button>
          </div>

          {isLeader && <ConflictAlert conflicts={findConflicts(data)} linkToEvent />}

          {!shown.length && <p className="muted">Nenhum culto {selected ? 'neste dia' : 'neste mês'}.</p>}
          {shown.map((event) => (
            <Link key={event.id} to={`/culto/${event.id}`} className="card event">
              <strong>{event.name}</strong>
              <span className="capitalize">{formatDate(event.date)} às {formatTime(event.start_time)}</span>
              <span className="row">
                {ministriesOf(event).map((m) => <span key={m.id} className="tag" style={{ background: m.color }}>{m.name}</span>)}
                {data.assignments.some((a) => a.event_id === event.id && a.status === 'declined') && (
                  <span className="badge declined">Pedido de substituição</span>
                )}
              </span>
            </Link>
          ))}

          {generating && <GeneratePanel data={data} busy={busy} act={act} onClose={() => setGenerating(false)} />}
        </>
      )}
    </>
  );
}
