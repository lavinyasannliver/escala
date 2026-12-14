import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Church, Clock, FileDown, Send } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useMonthData } from '../hooks/useMonthData.js';
import { deleteEvent, saveSermon } from '../services/eventService.js';
import { addAssignment, removeAssignments } from '../services/scheduleService.js';
import { blockReason, findConflicts } from '../utils/conflicts.js';
import { formatTime, fromISO } from '../utils/dates.js';
import { scheduleText, shareWhatsApp } from '../utils/share.js';
import { exportPdf } from '../utils/pdf.js';
import ConflictAlert from './ConflictAlert.jsx';
import Feedback from './Feedback.jsx';
import RoleSlot from './RoleSlot.jsx';
import SermonForm from './SermonForm.jsx';
import SongList from './SongList.jsx';

function status(assignments, vacancies) {
  const active = assignments.filter((a) => a.status !== 'declined');
  if (active.length < vacancies) return ['pending', 'Em montagem'];
  if (active.every((a) => a.status === 'confirmed')) return ['confirmed', 'Confirmada'];
  return ['', 'Aguardando confirmações'];
}

export default function EventSchedule({ event, eventError, eventBusy, actEvent }) {
  const navigate = useNavigate();
  const { isAdmin, isLeader, leads } = useAuth();
  const [songs, setSongs] = useState([]);
  const month = event.date.slice(0, 7);
  const { data, error, busy, act } = useMonthData(month);

  if (!data) return <Feedback error={error} loading />;

  const name = (profileId) => data.members.find((m) => m.id === profileId)?.name ?? '';
  const here = data.assignments.filter((a) => a.event_id === event.id);
  const vacancies = data.ministries.flatMap((m) => m.roles).reduce((sum, r) => sum + r.quantity, 0);
  const [statusClass, statusLabel] = status(here, vacancies);
  const people = new Set(here.filter((a) => a.status !== 'declined').map((a) => a.profile_id)).size;
  const fullDate = fromISO(event.date).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

  // Só quem exerce a função, está ativo e disponível
  const optionsFor = (role) => data.members.filter((m) =>
    m.active && m.roleIds.includes(role.id) && !blockReason({ ...data, profileId: m.id, roleId: role.id, event }));

  const leadsKind = (kind) => isAdmin || data.ministries.some((m) => m.kind === kind && leads(m.id));

  const change = (roleId) => (current, profileId) => act(async () => {
    if (current) await removeAssignments([current.id]);
    if (profileId) await addAssignment(event.id, roleId, profileId);
  });

  const remove = async () => {
    if (!window.confirm('Excluir este culto e a escala dele?')) return;
    try {
      await deleteEvent(event.id);
      navigate(`/calendario?mes=${month}`);
    } catch (e) {
      window.alert(e.message);
    }
  };

  return (
    <>
      <section className="card event-summary">
        <span className="icon-box"><Church size={24} /></span>
        <div className="grow">
          <h2>{event.name}</h2>
          <p className="muted meta">
            <CalendarDays size={16} /> {fullDate} <Clock size={16} /> {formatTime(event.start_time)}
          </p>
        </div>
        <span className={`badge ${statusClass}`}>{statusLabel}</span>
      </section>
      <Feedback error={error || eventError} />

      <div className="row">
        <button onClick={() => shareWhatsApp(scheduleText(event, data, songs))}><Send size={18} /> Enviar no WhatsApp</button>
        <button className="ghost" onClick={() => exportPdf(`${event.name} ${event.date}`, [event], data, songs)}>
          <FileDown size={18} /> Exportar PDF
        </button>
      </div>

      {isLeader && <ConflictAlert conflicts={findConflicts(data).filter((c) => c.eventId === event.id)} />}

      <div className="row between section-title">
        <div>
          <h2>Equipe escalada</h2>
          <p className="muted">Selecione uma pessoa para cada função.</p>
        </div>
        <small className="muted">{people} pessoas</small>
      </div>

      <div className="grid">
        {data.ministries.map((ministry) => {
          const roleIds = new Set(ministry.roles.map((r) => r.id));
          const filled = here.filter((a) => roleIds.has(a.role_id) && a.status !== 'declined').length;
          return (
            <section key={ministry.id} className="card">
              <div className="row between">
                <h3><i className="dot" style={{ background: ministry.color }} />{ministry.name}</h3>
                <small className="muted">{filled}/{ministry.roles.reduce((sum, r) => sum + r.quantity, 0)}</small>
              </div>
              {ministry.roles.map((role) => (
                <RoleSlot
                  key={role.id}
                  role={role}
                  assigned={here.filter((a) => a.role_id === role.id).map((a) => ({ ...a, name: name(a.profile_id) }))}
                  options={optionsFor(role)}
                  canEdit={leads(ministry.id)}
                  busy={busy}
                  onChange={change(role.id)}
                  onRemove={(id) => act(() => removeAssignments([id]))}
                />
              ))}
            </section>
          );
        })}
      </div>

      <div className="grid">
        <SongList eventId={event.id} canEdit={leadsKind('louvor')} onChange={setSongs} />
        <SermonForm
          event={event}
          canEdit={leadsKind('pregacao')}
          busy={eventBusy}
          onSave={(theme, text) => actEvent(() => saveSermon(event.id, theme, text))}
        />
      </div>

      {isAdmin && <button className="danger" onClick={remove}>Excluir culto</button>}
    </>
  );
}
