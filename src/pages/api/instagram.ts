export const prerender = false;

import type { APIRoute } from 'astro';
import { fetchInstagramPosts, metaInstagramConfigured } from '../../server/meta-instagram';
import { json } from '../../server/http';

export const GET: APIRoute = async () => {
  if (!metaInstagramConfigured()) {
    return json({ configured: false, posts: [] }, 200, {
      'Cache-Control': 'public, max-age=300',
    });
  }

  const posts = await fetchInstagramPosts(6);
  return json({ configured: true, posts }, 200, {
    'Cache-Control': 'public, max-age=3600',
  });
};