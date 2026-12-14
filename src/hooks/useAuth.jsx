import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient.js';
import { getMyProfile } from '../services/memberService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = carregando
  const [profile, setProfile] = useState(undefined);
  const [error, setError] = useState('');

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;

  useEffect(() => {
    if (session === undefined) return;
    if (!userId) {
      setProfile(null);
      return;
    }
    setProfile(undefined);
    setError('');
    getMyProfile(userId)
      .then(setProfile)
      .catch((e) => { setError(e.message); setProfile(null); });
  }, [userId, session === undefined]);

  const isAdmin = profile?.access === 'admin';
  const leads = (ministryId) =>
    isAdmin || (profile?.access === 'leader' && profile.leaderOf.includes(ministryId));
  const isLeader = isAdmin || (profile?.access === 'leader' && profile.leaderOf.length > 0);
  const loading = session === undefined || profile === undefined;

  return (
    <AuthContext.Provider value={{ session, profile, loading, error, isAdmin, isLeader, leads }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
