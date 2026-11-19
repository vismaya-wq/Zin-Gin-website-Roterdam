export const prerender = false;

import type { APIRoute } from 'astro';
import { isSupabaseConfigured } from '../../../lib/supabase/env';
import { listReservations } from '../../../server/db';
import { sbListReservations } from '../../../server/supabase-cms';
import { guardStaff } from '../../../server/staff-auth';

function escapeCsv(value: string) {
  const next = value.replace(/"/g, '""');
  return /[",\n]/.test(next) ? `"${next}"` : next;
}

export const GET: APIRoute = async ({ request, cookies }) => {
  const auth = await guardStaff(cookies, request, 'owner');
  if ('error' in auth) return auth.error;

  const rows = isSupabaseConfigured() && auth.supabase ? await sbListReservations(auth.supabase) : listReservations();

  const header = ['id', 'name', 'email', 'phone', 'date', 'time', 'guests', 'status', 'seating', 'remarks', 'created_at'];
  const lines = [
    header.join(','),
    ...rows.map((row) =>
      [
        row.id,
        row.name,
        row.email,
        row.phone,
        row.date,
        row.time,
        String(row.guests),
        row.status,
        row.seating,
        row.remarks,
        row.createdAt,
      ]
        .map((cell) => escapeCsv(String(cell ?? '')))
        .join(','),
    ),
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="zin-gin-reservations.csv"',
    },
  });
};