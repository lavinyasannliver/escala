import { Link } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync.js';
import { listEvents } from '../services/eventService.js';
import { addMonths, currentMonth, monthRange, today } from '../utils/dates.js';
import Feedback from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import EventPage from './EventPage.jsx';

/** Tela inicial: a escala do próximo culto. */
export default function NextSchedule() {
  const { data, error } = useAsync(
    () => listEvents(today(), monthRange(addMonths(currentMonth(), 2)).to), []);

  if (!data) return <Feedback error={error} loading />;
  if (data.length) return <EventPage eventId={data[0].id} />;

  return (
    <>
      <PageHeader eyebrow="Próximo culto" title="Escala do culto" subtitle="Nenhum culto agendado por enquanto." />
      <Link className="button" to="/calendario">Abrir calendário</Link>
    </>
  );
}
