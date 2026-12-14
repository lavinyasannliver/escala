import { supabase, run, isDemo, exitDemo } from './supabaseClient.js';

export const signIn = (email, password) =>
  run(supabase.auth.signInWithPassword({ email, password }));

export const signUp = (email, password) =>
  run(supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } }));

export const resetPassword = (email) =>
  run(supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/nova-senha` }));

export const updatePassword = (password) => run(supabase.auth.updateUser({ password }));

export const signOut = () => (isDemo ? exitDemo() : run(supabase.auth.signOut()));
