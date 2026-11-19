export type SendEmailResult =
  | { ok: true }
  | { skipped: true; reason: 'missing_config' | 'invalid_to' }
  | { error: true; reason: string };

const DEFAULT_RESEND_FROM = 'Zin & Gin <onboarding@resend.dev>';

function env(name: string) {
  return (typeof process !== 'undefined' ? process.env[name] : '')?.trim() || '';
}

export function isSmtpConfigured() {
  return Boolean(env('SMTP_HOST') && env('SMTP_USER') && env('SMTP_PASS'));
}

export function isResendConfigured() {
  return Boolean(env('RESEND_API_KEY'));
}

/** True when guest reservation emails can be sent (Gmail/SMTP or Resend). */
export function isEmailConfigured() {
  return isSmtpConfigured() || isResendConfigured();
}

function smtpFromAddress() {
  return env('SMTP_FROM') || env('SMTP_USER') || 'Zin & Gin <zinandgin@gmail.com>';
}

async function sendViaSmtp(input: { to: string; subject: string; body: string }): Promise<SendEmailResult> {
  const host = env('SMTP_HOST');
  const user = env('SMTP_USER');
  const pass = env('SMTP_PASS');
  const port = Number(env('SMTP_PORT') || '587');
  const secure = env('SMTP_SECURE') === 'true' || port === 465;

  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: smtpFromAddress(),
      to: input.to,
      subject: input.subject,
      text: input.body,
    });
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMTP send failed.';
    console.error('[email] SMTP error', message);
    return { error: true, reason: message };
  }
}

async function sendViaResend(input: { to: string; subject: string; body: string }): Promise<SendEmailResult> {
  const key = env('RESEND_API_KEY');
  const from = env('RESEND_FROM_EMAIL') || DEFAULT_RESEND_FROM;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [input.to],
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
        'Resend test mode: verify a domain, or use Gmail SMTP instead (see docs/EMAIL-SETUP.md).';
    }
    return { error: true, reason };
  }
  return { ok: true };
}

/**
 * Sends plain-text mail to a guest or restaurant inbox.
 * Prefers SMTP (e.g. zinandgin@gmail.com) when configured; otherwise Resend.
 */
export async function sendTransactionalEmail(input: { to: string; subject: string; body: string }): Promise<SendEmailResult> {
  const to = input.to.trim();
  if (!to || !to.includes('@')) return { skipped: true, reason: 'invalid_to' };

  if (isSmtpConfigured()) {
    return sendViaSmtp(input);
  }

  if (isResendConfigured()) {
    return sendViaResend(input);
  }

  console.warn('[email] Skipped — configure SMTP (Gmail) or RESEND_API_KEY on the server.', { to, subject: input.subject });
  return { skipped: true, reason: 'missing_config' };
}