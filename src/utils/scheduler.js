import { blockReason } from './conflicts.js';

/**
 * Preenche as vagas abertas dos cultos com rodízio: escolhe quem serviu menos,
 * depois quem fez menos vezes aquela função, depois quem está há mais tempo sem servir.
 * Não grava nada: devolve a proposta e as vagas que ficaram sem ninguém.
 */
export function generateSchedule({ events, roles, members, assignments, history, unavailability, compatibility }) {
  const planned = [...assignments];
  const additions = [];
  const gaps = [];
  const past = [...history].filter((a) => a.status !== 'declined');
  const ordered = [...events].sort((a, b) =>
    (a.date + a.start_time).localeCompare(b.date + b.start_time));
  const position = new Map(ordered.map((e, i) => [e.id, i]));

  const stats = (profileId, roleId) => {
    const current = planned.filter((a) => a.profile_id === profileId && a.status !== 'declined');
    const all = [...past, ...current].filter((a) => a.profile_id === profileId);
    return {
      // conta cultos, não funções: acumular ministro + violão vale um dia
      month: new Set(current.map((a) => a.event_id)).size,
      total: new Set(all.map((a) => a.event_id)).size,
      role: all.filter((a) => a.role_id === roleId).length,
      last: Math.max(-1, ...current.map((a) => position.get(a.event_id) ?? -1)),
    };
  };

  for (const event of ordered) {
    const candidatesFor = (role) => members.filter((m) =>
      m.active && m.roleIds.includes(role.id) && !blockReason({
        profileId: m.id, roleId: role.id, event, events: ordered,
        assignments: planned, unavailability, compatibility,
      }));

    // funções com menos candidatos primeiro
    const open = [...roles].sort((a, b) => candidatesFor(a).length - candidatesFor(b).length);

    for (const role of open) {
      const filled = planned.filter((a) =>
        a.event_id === event.id && a.role_id === role.id && a.status !== 'declined').length;

      for (let slot = filled; slot < role.quantity; slot += 1) {
        const ranked = candidatesFor(role)
          .map((m) => ({ m, s: stats(m.id, role.id) }))
          .sort((x, y) =>
            x.s.month - y.s.month
            || x.s.total - y.s.total
            || x.s.role - y.s.role
            || x.s.last - y.s.last
            || x.m.name.localeCompare(y.m.name));
        if (!ranked.length) {
          gaps.push({ event, role, missing: role.quantity - slot });
          break;
        }
        const row = { event_id: event.id, role_id: role.id, profile_id: ranked[0].m.id };
        planned.push({ ...row, status: 'pending' });
        additions.push(row);
      }
    }
  }
  return { additions, gaps };
}
