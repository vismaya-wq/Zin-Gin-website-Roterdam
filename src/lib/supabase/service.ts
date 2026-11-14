import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabaseUrl } from './env';

/** Server-only Supabase client (bypasses RLS). Use only after guardStaff() checks. */
export function createSupabaseServiceClient(): SupabaseClient | null {
  const key = (
    (typeof process !== 'undefined' ? process.env.SUPABASE_SERVICE_ROLE_KEY : '') ||
    import.meta.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
  const url = supabaseUrl();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}