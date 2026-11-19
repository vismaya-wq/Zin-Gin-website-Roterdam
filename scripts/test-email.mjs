import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(root, '.env') });

const to = process.argv[2];
if (!to || !to.includes('@')) {
  console.error('Usage: node scripts/test-email.mjs you@example.com');
  process.exit(1);
}

const env = (name) => (process.env[name] || '').trim();
const smtpReady = env('SMTP_HOST') && env('SMTP_USER') && env('SMTP_PASS');
const resendKey = env('RESEND_API_KEY');

if (!smtpReady && !resendKey) {
  console.error(
    'No mail transport configured. Add Gmail SMTP (SMTP_HOST, SMTP_USER, SMTP_PASS) or RESEND_API_KEY to .env — see docs/EMAIL-SETUP.md.',
  );
  process.exit(1);
}

const subject = 'Zin & Gin — email test';
const text = smtpReady
  ? 'If you receive this, Gmail SMTP is configured correctly for the website.'
  : 'If you receive this, Resend is configured correctly for the website.';

if (smtpReady) {
  const nodemailer = await import('nodemailer');
  const port = Number(env('SMTP_PORT') || '587');
  const secure = env('SMTP_SECURE') === 'true' || port === 465;
  const transporter = nodemailer.createTransport({
    host: env('SMTP_HOST'),
    port,
    secure,
    auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') },
  });
  const from = env('SMTP_FROM') || env('SMTP_USER');
  try {
    const info = await transporter.sendMail({ from, to, subject, text });
    console.log('Sent OK via SMTP:', info.messageId || info.response);
  } catch (err) {
    console.error('SMTP send failed:', err.message || err);
    process.exit(1);
  }
} else {
  const from = env('RESEND_FROM_EMAIL') || 'Zin & Gin <onboarding@resend.dev>';
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });
  const body = await response.text();
  if (!response.ok) {
    console.error('Resend send failed:', response.status, body);
    process.exit(1);
  }
  console.log('Sent OK via Resend:', body);
}