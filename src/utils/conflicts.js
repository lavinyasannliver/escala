import { formatDate } from './dates.js';

const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export function overlaps(a, b) {
  if (a.date !== b.date) return false;
  return minutes(a.start_time) < minutes(b.start_time) + b.duration_min
    && minutes(b.start_time) < minutes(a.start_time) + a.duration_min;
}

export function compatible(roleA, roleB, pairs) {
  return pairs.some((p) =>
    (p.role_a === roleA && p.role_b === roleB) || (p.role_a === roleB && p.role_b === roleA));
}

/** A pessoa pode assumir esta função neste culto? Devolve o motivo, se não puder. */
export function blockReason({ profileId, roleId, event, events, assignments, unavailability, compatibility }) {
  if (unavailability.some((u) => u.profile_id === profileId && u.date === event.date)) {
    return 'indisponível nesta data';
  }
  for (const a of assignments) {
    if (a.profile_id !== profileId) continue;
    const other = events.find((e) => e.id === a.event_id);
    if (!other) continue;
    const sameEvent = other.id === event.id;
    if (a.status === 'declined') {
      if (sameEvent && a.role_id === roleId) return 'já recusou esta escala';
      continue;
    }
    if (sameEvent && a.role_id === roleId) return 'já está nesta função';
    if (!sameEvent && !overlaps(event, other)) continue;
    if (sameEvent && compatible(a.role_id, roleId, compatibility)) continue;
    return 'já escalado em outra função neste horário';
  }
  return null;
}

/** Lista os conflitos das escalas já gravadas. */
export function findConflicts({ events, assignments, unavailability, compatibility, members, ministries }) {
  const name = (id) => members.find((m) => m.id === id)?.name ?? 'Alguém';
  const roleName = (id) => ministries.flatMap((m) => m.roles).find((r) => r.id === id)?.name ?? '';
  const eventById = new Map(events.map((e) => [e.id, e]));
  const active = assignments.filter((a) => a.status !== 'declined' && eventById.has(a.event_id));
  const result = [];

  active.forEach((a, i) => {
    const event = eventById.get(a.event_id);
    if (unavailability.some((u) => u.profile_id === a.profile_id && u.date === event.date)) {
      result.push({
        eventId: event.id,
        message: `${name(a.profile_id)} está indisponível em ${formatDate(event.date)} (${roleName(a.role_id)}).`,
      });
    }
    active.slice(i + 1).forEach((b) => {
      if (b.profile_id !== a.profile_id) return;
      const other = eventById.get(b.event_id);
      const sameEvent = other.id === event.id;
      if (!sameEvent && !overlaps(event, other)) return;
      if (sameEvent && compatible(a.role_id, b.role_id, compatibility)) return;
      result.push({
        eventId: event.id,
        message: `${name(a.profile_id)} está em ${roleName(a.role_id)} e ${roleName(b.role_id)} no mesmo horário, ${formatDate(event.date)}.`,
      });
    });
  });
  return result;
}
