import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return Boolean(supabaseUrl && supabaseAnonKey);
};

// Only create client if credentials are present
let _supabase: SupabaseClient | null = null;

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    if (!isSupabaseConfigured()) {
      // Return a no-op for common methods when not configured
      if (prop === 'from' || prop === 'storage' || prop === 'auth' || prop === 'channel' || prop === 'removeChannel') {
        return () => ({
          select: () => ({ data: null, error: new Error('Supabase not configured') }),
          insert: () => ({ data: null, error: new Error('Supabase not configured') }),
          update: () => ({ data: null, error: new Error('Supabase not configured') }),
          delete: () => ({ data: null, error: new Error('Supabase not configured') }),
          from: () => ({}),
          getSession: () => Promise.resolve({ data: { session: null }, error: null }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        });
      }
      return undefined;
    }

    // Lazily create the client on first use
    if (!_supabase) {
      _supabase = createClient(supabaseUrl, supabaseAnonKey);
    }

    return (_supabase as unknown as Record<string, unknown>)[prop as string];
  },
});
