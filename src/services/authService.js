import { supabase, run } from './supabaseClient.js';

export const signIn = (email, password) =>
  run(supabase.auth.signInWithPassword({ email, password }));

export const resetPassword = (email) =>
  run(supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/nova-senha` }));

export const updatePassword = (password) => run(supabase.auth.updateUser({ password }));

export const signOut = () => run(supabase.auth.signOut());
