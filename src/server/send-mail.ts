export async function sendTransactionalEmail(input: { to: string; subject: string; body: string }) {
  const to = input.to.trim();
  if (!to || !to.includes('@')) return { skipped: true as const };

  const key = (typeof process !== 'undefined' ? process.env.RESEND_API_KEY : '')?.trim() || '';
  const from = (typeof process !== 'undefined' ? process.env.RESEND_FROM_EMAIL : '')?.trim() || 'Zin & Gin <noreply@zinandgin.nl>';

  if (!key) {
    console.info('[email:stub]', { to, subject: input.subject });
    return { skipped: true as const };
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
    console.error('sendTransactionalEmail', response.status, detail);
    return { error: 'Could not send email.' as const };
  }
  return { ok: true as const };
}