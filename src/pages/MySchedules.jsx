import { useAuth } from '../hooks/useAuth.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { listEvents } from '../services/eventService.js';
import { listAssignments, respond } from '../services/scheduleService.js';
import { listMinistries } from '../services/ministryService.js';
import { addMonths, currentMonth, monthRange, today } from '../utils/dates.js';
import AssignmentCard from '../components/AssignmentCard.jsx';
import Feedback from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function MySchedules() {
  const { profile } = useAuth();
  const { data, error, busy, act } = useAsync(async () => {
    const from = today();
    const to = monthRange(addMonths(currentMonth(), 1)).to;
    const [events, assignments, ministries] = await Promise.all([
      listEvents(from, to), listAssignments(from, to), listMinistries(),
    ]);
    return { events, assignments, ministries };
  }, []);

  const mine = data
    ? data.events.flatMap((event) => data.assignments
      .filter((a) => a.event_id === event.id && a.profile_id === profile.id)
      .map((assignment) => {
        const ministry = data.ministries.find((m) => m.roles.some((r) => r.id === assignment.role_id));
        return { assignment, event, ministry, role: ministry.roles.find((r) => r.id === assignment.role_id) };
      }))
    : [];

  return (
    <>
      <PageHeader eyebrow="Sua agenda" title="Minhas escalas" subtitle="Confirme sua presença ou peça substituição." />
      <Feedback error={error} loading={!data} />
      {data && !mine.length && <p className="card">Você não está escalado nos próximos cultos. 🙂</p>}
      {mine.map(({ assignment, event, ministry, role }) => (
        <AssignmentCard
          key={assignment.id}
          assignment={assignment}
          event={event}
          role={role}
          color={ministry.color}
          busy={busy}
          onRespond={(status, reason) => act(() => respond(assignment.id, status, reason))}
        />
      ))}
    </>
  );
}
