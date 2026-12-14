import { useAsync } from './useAsync.js';
import { listEvents } from '../services/eventService.js';
import { listAssignments } from '../services/scheduleService.js';
import { listMembers } from '../services/memberService.js';
import { listMinistries, listCompatibility } from '../services/ministryService.js';
import { listUnavailability } from '../services/unavailabilityService.js';
import { monthRange, addMonths } from '../utils/dates.js';

/** Tudo o que o calendário e a escala precisam de um mês ('AAAA-MM'). */
export function useMonthData(month) {
  return useAsync(async () => {
    const { from, to } = monthRange(month);
    const historyFrom = monthRange(addMonths(month, -2)).from;
    const [events, history, members, ministries, compatibility, unavailability] = await Promise.all([
      listEvents(from, to),
      listAssignments(historyFrom, to), // inclui 2 meses anteriores para o rodízio
      listMembers(),
      listMinistries(),
      listCompatibility(),
      listUnavailability(from, to),
    ]);
    const ids = new Set(events.map((e) => e.id));
    return {
      events,
      assignments: history.filter((a) => ids.has(a.event_id)),
      history: history.filter((a) => !ids.has(a.event_id)),
      members,
      ministries,
      compatibility,
      unavailability,
    };
  }, [month]);
}
