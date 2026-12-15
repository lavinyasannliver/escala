import { supabase, run } from './supabaseClient.js';

/** Escalas que qualquer visitante pode ver. */
export const getPublicSchedule = (from) => run(supabase.rpc('public_schedule', { p_from: from }));
