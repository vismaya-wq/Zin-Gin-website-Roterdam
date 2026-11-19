# Reservation emails (Resend + Netlify)

Guest bookings are saved in Supabase **even when email is off**. Emails only send when **Resend** is configured on **Netlify**.

## Why you did not get mail

The live site had **no `RESEND_API_KEY`**. The server skipped sending (no error on the booking form).

## Part 1 — Resend (about 5 minutes)

1. Open **[https://resend.com](https://resend.com)** and sign up (use the email you want for testing, e.g. `vismaya@emildasolutions.com`).
2. Go to **API Keys** → **Create API Key** → name it `zin-gin-netlify` → copy the key (starts with `re_`). Store it somewhere safe.

### For real guest addresses (recommended)

Guests use many different emails. Resend requires a **verified domain**:

1. In Resend: **Domains** → **Add Domain** (e.g. a domain you control for Zin & Gin, or your agency domain).
2. Add the **DNS records** Resend shows (TXT/MX) at your domain host.
3. Wait until status is **Verified**.
4. Choose a sender, e.g. `Zin & Gin <bookings@yourdomain.com>`.

### Quick test only (no domain yet)

- Leave `RESEND_FROM_EMAIL` unset → the site uses `onboarding@resend.dev`.
- Resend only delivers to **the same email you used to sign up for Resend**, not arbitrary guest emails.

## Part 2 — Netlify environment variables

1. Log in to **[https://app.netlify.com](https://app.netlify.com)**.
2. Open the **Zin & Gin** site (e.g. `zin-and-gin`).
3. **Site configuration** → **Environment variables** (or **Build & deploy** → **Environment**).
4. **Add a variable** (do for **Production**, and **Deploy previews** if you test there):

| Key | Value |
|-----|--------|
| `RESEND_API_KEY` | Your `re_...` key from Resend |
| `RESEND_FROM_EMAIL` | (Optional until domain verified) `Zin & Gin <bookings@yourdomain.com>` |
| `RESTAURANT_NOTIFY_EMAIL` | (Optional) `zinandgin@gmail.com` — alert on each new booking |

5. **Save**.
6. **Deploys** → **Trigger deploy** → **Deploy site** (so the new variables load).

## Part 3 — Test

1. **Admin** → [https://zin-and-gin.netlify.app/admin](https://zin-and-gin.netlify.app/admin) → **Reservations**.  
   If email is still off, you’ll see a yellow notice at the top.
2. Submit a test on [https://zin-and-gin.netlify.app/reserve](https://zin-and-gin.netlify.app/reserve).
3. In admin, open the booking → **Confirm** → guest should get **“Your table at Zin & Gin is confirmed”**.

## Local testing (optional)

1. Copy `.env.example` to `.env` and fill `RESEND_API_KEY`.
2. Run: `node scripts/test-email.mjs your@email.com`
3. Run `npm run dev` and book on `http://localhost:4322/reserve`.

## Troubleshooting

| Symptom | Fix |
|--------|-----|
| Booking works, no email | Add `RESEND_API_KEY` on Netlify and redeploy |
| Resend 403 “verify a domain” | Verify domain; set `RESEND_FROM_EMAIL` to that domain |
| Email in spam | Verify domain + SPF/DKIM in Resend |
| Admin confirm, no guest email | Same as above; check Netlify function logs after confirm |