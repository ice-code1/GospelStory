import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/api/base44Client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ensure user has profile and wallet rows
  const ensureUserRows = async (user) => {
    if (!user) return;

    try {
      // ✅ Profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!profile) {
        const { error: insertProfileErr } = await supabase.from('profiles').insert({
          id: user.id,
          email: user.email,
          role: 'reader', // default role
        });
        if (insertProfileErr) console.error('Failed to insert profile:', insertProfileErr);
      }
    } catch (err) {
      console.log('Profile check/insert skipped:', err.message);
    }

    try {
      // ✅ Wallet table
      const { data: wallet, error: walletError } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!wallet) {
        const { error: insertWalletErr } = await supabase.from('wallets').insert({
          user_id: user.id,
          coin_balance: 0,
          total_purchased: 0,
          total_spent: 0,
        });
        if (insertWalletErr) console.error('Failed to insert wallet:', insertWalletErr);
      }
    } catch (err) {
      console.log('Wallet check/insert skipped:', err.message);
    }
  };

  useEffect(() => {
    let mounted = true;

    // 1️⃣ Get initial session
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);

      if (data.session?.user) {
        ensureUserRows(data.session.user);
      }
    });

    // 2️⃣ Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      if (session?.user) {
        ensureUserRows(session.user);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account', // lets user choose account each time
        },
      },
    });
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Sign-out error:', error.message);

    setSession(null);
    setUser(null);

    // Clear any cached sessions
    localStorage.clear();
    sessionStorage.clear();

    // Redirect to a clean page
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        isAuthenticated: !!user,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
