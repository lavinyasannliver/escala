import { Link, useParams } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { useAsync } from '../hooks/useAsync.js';
import { getEvent } from '../services/eventService.js';
import { formatDate } from '../utils/dates.js';
import EventSchedule from '../components/EventSchedule.jsx';
import Feedback from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function EventPage({ eventId }) {
  const params = useParams();
  const id = eventId ?? params.id;
  const { data: event, error, act, busy } = useAsync(() => getEvent(id), [id]);

  if (!event) return <Feedback error={error} loading />;

  return (
    <>
      <PageHeader eyebrow={formatDate(event.date)} title="Escala do culto" subtitle="Organize quem estará servindo.">
        <Link className="button ghost" to={`/calendario?mes=${event.date.slice(0, 7)}`}>
          <CalendarDays size={18} /> Ver calendário
        </Link>
      </PageHeader>
      <EventSchedule key={event.id} event={event} eventError={error} eventBusy={busy} actEvent={act} />
    </>
  );
}
