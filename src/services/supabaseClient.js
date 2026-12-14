import { createClient } from '@supabase/supabase-js';
import { createDemoClient } from '../demo/demoClient.js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

function readDemoFlag() {
  try {
    return sessionStorage.getItem('demo') === '1';
  } catch {
    return false;
  }
}

export const isDemo = readDemoFlag();
export const hasDatabase = Boolean(url && key);

// Sem .env ou em demonstração, usa os dados na memória
export const supabase = isDemo || !hasDatabase ? createDemoClient(isDemo) : createClient(url, key);

export function enterDemo() {
  sessionStorage.setItem('demo', '1');
  window.location.assign('/');
}

export function exitDemo() {
  sessionStorage.removeItem('demo');
  window.location.assign('/entrar');
}

/** Devolve os dados ou lança o erro do Supabase. */
export async function run(query) {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}
