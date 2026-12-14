import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasDatabase = Boolean(url && key);

// Sem o .env, a tela de login ainda abre e avisa que falta configurar
export const supabase = createClient(url || 'https://sem-configuracao.invalid', key || 'sem-chave');

/** Devolve os dados ou lança o erro do Supabase. */
export async function run(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}
