export const prerender = false;

import type { APIRoute } from 'astro';
import { guardStaff } from '../../../server/staff-auth';
import { isEmailConfigured } from '../../../server/send-mail';
import { json } from '../../../server/http';

export const GET: APIRoute = async ({ request, cookies }) => {
  const auth = await guardStaff(cookies, request, 'manager');
  if ('error' in auth) return auth.error;

  const keySet = isEmailConfigured();
  const fromSet = Boolean((process.env.RESEND_FROM_EMAIL || '').trim());
  const from = (process.env.RESEND_FROM_EMAIL || '').trim() || 'Zin & Gin <onboarding@resend.dev>';

  return json({
    resendKeySet: keySet,
    fromAddressConfigured: fromSet,
    effectiveFrom: from,
    ready: keySet,
    message: keySet
      ? fromSet
        ? 'Reservation emails are enabled.'
        : 'API key set. Using Resend test sender (onboarding@resend.dev) — verify a domain for all guest inboxes.'
      : 'Reservation emails are OFF. Add RESEND_API_KEY in Netlify environment variables, then redeploy.',
  });
};