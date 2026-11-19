import type { Reservation } from '../data/ops';
import { SEATING_PREFERENCES } from '../data/hotel';
import { SITE } from '../data/site';
import { sendTransactionalEmail, type SendEmailResult } from './send-mail';

const seatingLabel = (id: string) => SEATING_PREFERENCES.find((item) => item.id === id)?.label ?? id;

function footer() {
  return 'Zin & Gin · Inside Teleport Hotel · Schiekade 730, Rotterdam';
}

export async function emailReservationPendingAck(reservation: Reservation) {
  if (!reservation.email) return { guest: 'skipped' as const };
  const guest = await sendTransactionalEmail({
    to: reservation.email,
    subject: 'We received your table request — Zin & Gin',
    body: [
      `Hello ${reservation.name},`,
      '',
      'Thank you — we have your reservation request and will confirm shortly.',
      '',
      `Date: ${reservation.date}`,
      `Time: ${reservation.time}`,
      `Guests: ${reservation.guests}`,
      '',
      footer(),
    ].join('\n'),
  });
  const notifyTo = (process.env.RESTAURANT_NOTIFY_EMAIL || SITE.email).trim();
  if (notifyTo) {
    await sendTransactionalEmail({
      to: notifyTo,
      subject: `New table request — ${reservation.name}`,
      body: [
        'New reservation request on the website:',
        '',
        `Name: ${reservation.name}`,
        `Email: ${reservation.email}`,
        `Phone: ${reservation.phone}`,
        `Date: ${reservation.date} · ${reservation.time}`,
        `Guests: ${reservation.guests}`,
        `Seating: ${seatingLabel(reservation.seating)}`,
        reservation.remarks ? `Note: ${reservation.remarks}` : '',
        '',
        'Open the admin desk to confirm or decline.',
      ]
        .filter(Boolean)
        .join('\n'),
    });
  }
  return { guest: statusOf(guest) };
}

function statusOf(result: SendEmailResult): 'ok' | 'skipped' | 'error' {
  if ('ok' in result) return 'ok';
  if ('skipped' in result) return 'skipped';
  return 'error';
}

export async function emailReservationUpdate(reservation: Reservation, kind: 'confirmed' | 'declined' | 'cancelled' | 'modified') {
  if (!reservation.email) return;
  if (kind === 'confirmed') {
    await sendTransactionalEmail({
      to: reservation.email,
      subject: 'Your table at Zin & Gin is confirmed',
      body: [
        `Hello ${reservation.name},`,
        '',
        'Your table is confirmed.',
        '',
        `Date: ${reservation.date}`,
        `Time: ${reservation.time}`,
        `Guests: ${reservation.guests}`,
        `Seating: ${seatingLabel(reservation.seating)}`,
        '',
        footer(),
      ].join('\n'),
    });
    return;
  }
  if (kind === 'declined') {
    await sendTransactionalEmail({
      to: reservation.email,
      subject: 'Update on your Zin & Gin reservation',
      body: [
        `Hello ${reservation.name},`,
        '',
        'Unfortunately we cannot accommodate this request at the chosen time. Please contact us or submit another time — we would love to host you.',
        '',
        footer(),
      ].join('\n'),
    });
    return;
  }
  if (kind === 'cancelled') {
    await sendTransactionalEmail({
      to: reservation.email,
      subject: 'Your Zin & Gin reservation was cancelled',
      body: [`Hello ${reservation.name},`, '', 'Your reservation has been cancelled. We hope to see you soon.', '', footer()].join('\n'),
    });
    return;
  }
  await sendTransactionalEmail({
    to: reservation.email,
    subject: 'Updated details for your Zin & Gin reservation',
    body: [
      `Hello ${reservation.name},`,
      '',
      'We suggested a change to your booking:',
      reservation.alternativeTime ? `Suggested time: ${reservation.alternativeTime}` : '',
      reservation.alternativeSeating ? `Suggested seating: ${seatingLabel(reservation.alternativeSeating)}` : '',
      '',
      `Date: ${reservation.date}`,
      `Guests: ${reservation.guests}`,
      '',
      footer(),
    ]
      .filter(Boolean)
      .join('\n'),
  });
}