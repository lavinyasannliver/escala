import { supabase, run } from './supabaseClient.js';

export async function listMinistries() {
  const rows = await run(supabase.from('ministries').select('*, roles(*)').order('name'));
  // mesma ordem em todas as telas: louvor, demais, pregação
  const order = { louvor: 0, geral: 1, pregacao: 2 };
  rows.sort((a, b) => order[a.kind] - order[b.kind]);
  return rows.map((m) => ({ ...m, roles: m.roles.sort((a, b) => a.position - b.position) }));
}

export const listCompatibility = () => run(supabase.from('role_compatibility').select('*'));

const save = (table, { id, ...values }) =>
  run(id ? supabase.from(table).update(values).eq('id', id) : supabase.from(table).insert(values));

export const saveMinistry = (ministry) => save('ministries', ministry);
export const saveRole = (role) => save('roles', role);
export const deleteMinistry = (id) => run(supabase.from('ministries').delete().eq('id', id));
export const deleteRole = (id) => run(supabase.from('roles').delete().eq('id', id));

// O banco exige role_a < role_b
const pair = (x, y) => (x < y ? { role_a: x, role_b: y } : { role_a: y, role_b: x });

export const addCompatibility = (x, y) => run(supabase.from('role_compatibility').insert(pair(x, y)));
export const removeCompatibility = (x, y) =>
  run(supabase.from('role_compatibility').delete().match(pair(x, y)));
