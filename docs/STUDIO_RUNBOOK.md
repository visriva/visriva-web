# Visriva studio runbook (production)

## Admin login

1. Open `https://visriva.com/admin`
2. Enter `ADMIN_PASSWORD` (set in Cloudflare → visriva-web → Variables and Secrets).
3. Session cookie lasts 12 days; log out via admin sidebar.

## Leads & QR exports

- **Leads:** `/admin/leads` — export CSV via API link in UI (`/api/admin/leads/export`, requires admin session).
- **QR giveaway:** `/admin/qr` — entries export at `/api/admin/qr-entries/export`.

## Resend test

1. Confirm the Worker has `RESEND_API_KEY`, `RESEND_FROM` (`Visriva Alerts <alerts@visriva.com>`), `ALERT_EMAIL_TO`.
2. Submit a test quote at `/quote` or QR entry at `/qr`.
3. Check `visriva.work@gmail.com` (and spam). If missing, check Resend dashboard and domain verification for `visriva.com`.

## Health checks

- `GET https://visriva.com/api/health` — app up.
- `GET https://visriva.com/api/health/supabase` — DB connectivity (admin ops).

## Deploy & rollback

- **Git deploy:** push to `main` on `visriva/visriva-web` (Cloudflare Workers Builds).
- **CLI deploy:** `npm run deploy` from project root (after `npx wrangler login`).
- **Rollback:** Cloudflare → Workers & Pages → visriva-web → Deployments → roll back to a previous version.

## Integrations status

`/admin` dashboard → **Integrations status** card lists Resend, Umami, PostHog, Supabase env wiring.

## Client SMS (Oracle relay)

See `docs/ORACLE_SMS_RELAY.md`. Set `ORACLE_RELAY_URL` + `ORACLE_RELAY_SECRET` on the Worker. Test with admin `POST /api/admin/sms/test`.