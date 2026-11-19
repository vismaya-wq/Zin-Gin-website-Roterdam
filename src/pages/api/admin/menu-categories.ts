export const prerender = false;

import type { APIRoute } from 'astro';
import { isSupabaseConfigured } from '../../../lib/supabase/env';
import { guardStaff } from '../../../server/staff-auth';
import { sbSaveMenuCategory } from '../../../server/supabase-cms';
import { json } from '../../../server/http';

export const POST: APIRoute = async ({ request, cookies }) => {
  const auth = await guardStaff(cookies, request, 'owner');
  if ('error' in auth) return auth.error;

  let body: { name?: string; slug?: string };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Send category name.' }, 400);
  }

  if (!isSupabaseConfigured() || !auth.supabase) {
    return json({ error: 'Categories require Supabase.' }, 503);
  }

  const result = await sbSaveMenuCategory(auth.supabase, { name: body.name || '', slug: body.slug });
  if ('error' in result && result.error) return json({ error: result.error }, 400);
  return json({ ok: true });
};