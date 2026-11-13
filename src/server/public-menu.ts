import { createSupabaseAnonClient } from '../lib/supabase/anon';
import { isSupabaseConfigured } from '../lib/supabase/env';
import type { BookPage } from '../data/ops';
import { getPublicBook } from './db';
import { sbGetPublicBook } from './supabase-cms';

function isEmptyBook(pages: BookPage[]) {
  return !pages.length || (pages.length === 1 && pages[0].id === 'empty' && !pages[0].groups.length);
}

/** Shared menu book payload for /menu SSR and GET /api/menu. */
export async function loadPublicMenuPages(): Promise<BookPage[]> {
  const fallback = getPublicBook();
  if (!isSupabaseConfigured()) return fallback;
  try {
    const pages = await sbGetPublicBook(createSupabaseAnonClient());
    if (isEmptyBook(pages)) return fallback;
    return pages;
  } catch {
    return fallback;
  }
}
