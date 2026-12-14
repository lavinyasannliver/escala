import { supabase, run } from './supabaseClient.js';

/** Todas as escalas dos cultos entre duas datas. */
export async function listAssignments(from, to) {
  const rows = await run(
    supabase.from('assignments')
      .select('*, events!inner(date)')
      .gte('events.date', from)
      .lte('events.date', to),
  );
  return rows.map(({ events, ...a }) => a);
}

export const addAssignments = (rows) => run(supabase.from('assignments').insert(rows));
export const addAssignment = (eventId, roleId, profileId) =>
  addAssignments([{ event_id: eventId, role_id: roleId, profile_id: profileId }]);
export const removeAssignments = (ids) => run(supabase.from('assignments').delete().in('id', ids));
export const respond = (id, status, reason = null) =>
  run(supabase.rpc('respond_assignment', { p_id: id, p_status: status, p_reason: reason }));
