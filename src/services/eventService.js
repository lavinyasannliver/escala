import { supabase, run } from './supabaseClient.js';

export const listEvents = (from, to) =>
  run(supabase.from('events').select('*').gte('date', from).lte('date', to).order('date').order('start_time'));

export const getEvent = (id) => run(supabase.from('events').select('*').eq('id', id).single());

export const createEvent = (event) => run(supabase.from('events').insert(event));
export const deleteEvent = (id) => run(supabase.from('events').delete().eq('id', id));
export const createMonthEvents = (firstDay) =>
  run(supabase.rpc('create_month_events', { p_month: firstDay }));

export const saveSermon = (eventId, theme, text) =>
  run(supabase.rpc('save_sermon', { p_event: eventId, p_theme: theme, p_text: text }));

export const listTemplates = () =>
  run(supabase.from('service_templates').select('*').order('weekday').order('start_time'));
export const saveTemplate = ({ id, ...values }) =>
  run(id
    ? supabase.from('service_templates').update(values).eq('id', id)
    : supabase.from('service_templates').insert(values));
export const deleteTemplate = (id) => run(supabase.from('service_templates').delete().eq('id', id));
