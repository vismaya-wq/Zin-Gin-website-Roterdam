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

const key = (process.env.RESEND_API_KEY || '').trim();
const from = (process.env.RESEND_FROM_EMAIL || '').trim() || 'Zin & Gin <onboarding@resend.dev>';

if (!key) {
  console.error('RESEND_API_KEY is missing. Add it to .env (see .env.example) or Netlify.');
  process.exit(1);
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
    subject: 'Zin & Gin — email test',
    text: 'If you receive this, Resend is configured correctly for the website.',
  }),
});

const body = await response.text();
if (!response.ok) {
  console.error('Send failed:', response.status, body);
  process.exit(1);
}
console.log('Sent OK:', body);