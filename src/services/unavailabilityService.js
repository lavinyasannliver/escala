import { supabase, run } from './supabaseClient.js';

export const listUnavailability = (from, to) =>
  run(supabase.from('unavailability').select('*').gte('date', from).lte('date', to).order('date'));

export const addUnavailability = (profileId, date, reason) =>
  run(supabase.from('unavailability').insert({ profile_id: profileId, date, reason }));

export const removeUnavailability = (id) => run(supabase.from('unavailability').delete().eq('id', id));
