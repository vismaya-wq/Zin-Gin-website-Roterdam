export const prerender = false;

import type { APIRoute } from 'astro';
import { guardStaff } from '../../../server/staff-auth';
import { isEmailConfigured, isResendConfigured, isSmtpConfigured } from '../../../server/send-mail';
import { json } from '../../../server/http';

export const GET: APIRoute = async ({ request, cookies }) => {
  const auth = await guardStaff(cookies, request, 'manager');
  if ('error' in auth) return auth.error;

  const smtp = isSmtpConfigured();
  const resend = isResendConfigured();
  const ready = isEmailConfigured();

  let message = 'Reservation emails are OFF. Add Gmail SMTP or RESEND_API_KEY in Netlify, then redeploy.';
  if (smtp) {
    message = 'Gmail/SMTP is configured — guest emails should send from your restaurant mailbox.';
  } else if (resend) {
    const fromSet = Boolean((process.env.RESEND_FROM_EMAIL || '').trim());
    message = fromSet
      ? 'Resend is configured.'
      : 'Resend API key set (test sender). Verify a domain for all guest addresses, or switch to Gmail SMTP.';
  }

  return json({
    ready,
    transport: smtp ? 'smtp' : resend ? 'resend' : 'none',
    smtpConfigured: smtp,
    resendConfigured: resend,
    message,
  });
};