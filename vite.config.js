import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd());
  // Impede publicar o site sem a ligação com o banco
  if (command === 'build' && (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY)) {
    throw new Error('Faltam VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (arquivo .env ou variáveis da hospedagem).');
  }
  return { plugins: [react()] };
});
