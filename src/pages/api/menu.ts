export const prerender = false;

import type { APIRoute } from 'astro';
import { loadPublicMenuPages } from '../../server/public-menu';
import { json } from '../../server/http';

export const GET: APIRoute = async () => json({ pages: await loadPublicMenuPages() });
