import { supabase, run } from './supabaseClient.js';

export const listSongs = (eventId) =>
  run(supabase.from('songs').select('*').eq('event_id', eventId).order('position'));

export const addSong = (song) => run(supabase.from('songs').insert(song));
export const removeSong = (id) => run(supabase.from('songs').delete().eq('id', id));
