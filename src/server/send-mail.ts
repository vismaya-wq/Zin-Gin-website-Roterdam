export type SendEmailResult =
  | { ok: true }
  | { skipped: true; reason: 'missing_resend_key' | 'invalid_to' }
  | { error: true; reason: string };

const DEFAULT_FROM = 'Zin & Gin <onboarding@resend.dev>';

export function isEmailConfigured() {
  const key = (typeof process !== 'undefined' ? process.env.RESEND_API_KEY : '')?.trim() || '';
  return Boolean(key);
}

export async function sendTransactionalEmail(input: { to: string; subject: string; body: string }): Promise<SendEmailResult> {
  const to = input.to.trim();
  if (!to || !to.includes('@')) return { skipped: true, reason: 'invalid_to' };

  const key = (typeof process !== 'undefined' ? process.env.RESEND_API_KEY : '')?.trim() || '';
  const from =
    (typeof process !== 'undefined' ? process.env.RESEND_FROM_EMAIL : '')?.trim() || DEFAULT_FROM;

  if (!key) {
    console.warn('[email] Skipped — RESEND_API_KEY is not set on the server.', { to, subject: input.subject });
    return { skipped: true, reason: 'missing_resend_key' };
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: input.subject,
      text: input.body,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('[email] Resend error', response.status, detail);
    let reason = `Resend returned ${response.status}.`;
    if (detail.includes('verify a domain') || detail.includes('testing emails')) {
      reason =
        'Resend test mode: verify a domain in Resend and set RESEND_FROM_EMAIL, or send only to your Resend account email while using onboarding@resend.dev.';
    }
    return { error: true, reason };
  }
  return { ok: true };
}