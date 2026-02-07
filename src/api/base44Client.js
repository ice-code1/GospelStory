import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Base44 compatibility layer
 */
export const base44 = {
  auth: {
    signInWithGoogle: async () =>
      supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      }),

    getUser: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.user || null;
    },

    signOut: async () => supabase.auth.signOut(),
  },

  

  entities: {
    Book: {
      findMany: async () => supabase.from('books').select('*'),
      findById: async (id) => supabase.from('books').select('*').eq('id', id).maybeSingle(),
      create: async (data) => supabase.from('books').insert(data).select().single(),
    },

    Chapter: {
      findMany: async (bookId) =>
        supabase.from('chapters')
          .select('*')
          .eq('book_id', bookId)
          .order('chapter_number', { ascending: true }),
      create: async (data) => supabase.from('chapters').insert(data).select().single(),
    },

    Wallet: {
      get: async (userId) =>
        supabase.from('wallet').select('*').eq('user_id', userId).maybeSingle(),
    },
  },

  functions: {
    unlockChapter: async ({ userId, chapterId, coinsSpent, authorShare, platformShare }) =>
      supabase.from('chapterpurchase').insert({
        user_id: userId,
        chapter_id: chapterId,
        coins_spent: coinsSpent ?? 0,
        author_share: authorShare ?? 0,
        platform_share: platformShare ?? 0,
      }),
  },
};

export { supabase };
