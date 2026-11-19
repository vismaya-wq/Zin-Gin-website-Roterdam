# Reservation emails (Gmail or Resend + Netlify)

Guest bookings are saved in Supabase **even when email is off**. Confirmation mail sends when **Gmail SMTP** or **Resend** is configured on **Netlify** (or in local `.env`).

The site **prefers Gmail/SMTP** when `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are set. Resend is optional if you already use it.

## Why you might not get mail

Production had **no SMTP and no `RESEND_API_KEY`**. The server skips sending (the booking form still succeeds).

---

## Option A — Gmail (recommended for Zin & Gin)

Mail goes **directly from** `zinandgin@gmail.com` to the guest’s address. No Resend account required.

### 1. Google App Password

Gmail does not accept your normal password in apps. Use an **App Password**:

1. Sign in to the Google account **`zinandgin@gmail.com`** (or the inbox you want to send from).
2. Turn on **2-Step Verification** for that account ([Google Account → Security](https://myaccount.google.com/security)).
3. **Security** → **App passwords** → create one for **Mail** / **Other (Zin Gin website)**.
4. Copy the **16-character** password (no spaces when you paste into Netlify).

### 2. Netlify environment variables

1. [Netlify](https://app.netlify.com) → your site → **Site configuration** → **Environment variables**.
2. Add (Production, and Deploy previews if you test there):

| Key | Example value |
|-----|----------------|
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_SECURE` | `false` |
| `SMTP_USER` | `zinandgin@gmail.com` |
| `SMTP_PASS` | Your **App Password** (not your login password) |
| `SMTP_FROM` | (Optional) `Zin & Gin <zinandgin@gmail.com>` |
| `RESTAURANT_NOTIFY_EMAIL` | (Optional) Same or another inbox for **new booking** alerts |

3. **Save** → **Deploys** → **Trigger deploy** → **Deploy site**.

### 3. Test

1. Admin → [reservations](https://zin-and-gin.netlify.app/admin) — yellow banner should disappear when SMTP is live.
2. Book on [reserve](https://zin-and-gin.netlify.app/reserve) with a real guest email.
3. Confirm the booking in admin — guest should receive **“Your table at Zin & Gin is confirmed”**.

### Local test

Put the same variables in `.env`, then:

```bash
node scripts/test-email.mjs vismaya@emildasolutions.com
npm run dev
```

---

## Option B — Resend (alternative)

Use Resend if you prefer a dedicated email API and a **custom domain** (e.g. `bookings@yourdomain.com`).

1. [resend.com](https://resend.com) → **API Keys** → create key (`re_...`).
2. For **any** guest address, **verify a domain** in Resend and set `RESEND_FROM_EMAIL` to that domain.
3. Without a domain, `onboarding@resend.dev` only works for **limited testing** (often only the Resend account email).

Netlify variables:

| Key | Value |
|-----|--------|
| `RESEND_API_KEY` | `re_...` |
| `RESEND_FROM_EMAIL` | (After domain verify) `Zin & Gin <bookings@yourdomain.com>` |
| `RESTAURANT_NOTIFY_EMAIL` | (Optional) `zinandgin@gmail.com` |

Redeploy after saving.

---

## Troubleshooting

| Symptom | Fix |
|--------|-----|
| Booking works, no email | Add Gmail SMTP **or** `RESEND_API_KEY` on Netlify and redeploy |
| Gmail “Invalid login” | Use an **App Password**, not the normal Gmail password; 2FA must be on |
| Gmail rate limits | Fine for a small restaurant; for high volume use Resend + domain |
| Resend 403 “verify a domain” | Verify domain, or switch to Gmail SMTP (Option A) |
| Email in spam | Ask guests to check spam; custom domain + Resend improves deliverability |
| Admin confirm, no guest email | Check Netlify function logs; run `scripts/test-email.mjs` locally |