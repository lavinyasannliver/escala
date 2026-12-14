import { supabase, run } from './supabaseClient.js';

const FIELDS = '*, member_roles(role_id), profile_contacts(email, phone), ministry_leaders(ministry_id)';

const normalize = (row) => ({
  ...row,
  email: row.profile_contacts?.email ?? '',
  phone: row.profile_contacts?.phone ?? '',
  roleIds: (row.member_roles ?? []).map((r) => r.role_id),
  leaderOf: (row.ministry_leaders ?? []).map((l) => l.ministry_id),
});

export async function listMembers() {
  const rows = await run(supabase.from('profiles').select(FIELDS).order('name'));
  return rows.map(normalize);
}

export async function getMyProfile(userId) {
  const row = await run(supabase.from('profiles').select(FIELDS).eq('user_id', userId).maybeSingle());
  return row && row.active ? normalize(row) : null;
}

export const saveMember = (m) =>
  run(supabase.rpc('save_member', {
    p_id: m.id ?? null,
    p_name: m.name.trim(),
    p_email: m.email,
    p_phone: m.phone,
    p_access: m.access,
    p_active: m.active,
    p_roles: m.roleIds,
    p_ministries: m.leaderOf,
  }));

export const deleteMember = (id) => run(supabase.from('profiles').delete().eq('id', id));
