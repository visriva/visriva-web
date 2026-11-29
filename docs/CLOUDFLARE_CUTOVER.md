# visriva.com → Cloudflare Worker cutover

## Done automatically

- **11 Worker variables** copied from Vercel (public + non-secret config): site URL, Supabase URL/anon key, contact/social defaults, Resend from/alert to (if readable).
- Re-run anytime: `node scripts/migrate-vercel-env-to-cloudflare.mjs` (requires `vercel login`).

## You must add 4 secrets (Vercel will not export these via API)

In **Cloudflare** → **Workers & Pages** → **visriva-web** → **Settings** → **Variables and Secrets** → paste from **Vercel** → **visriva** → **Settings** → **Environment Variables** (Production):

| Key | Purpose |
|-----|---------|
| `ADMIN_PASSWORD` | `/admin` login |
| `ADMIN_SESSION_SECRET` | Admin session cookie |
| `SUPABASE_SERVICE_ROLE_KEY` | Leads, admin, server writes |
| `RESEND_API_KEY` | Quote / QR email alerts |

Or locally (one line each, values not echoed):

```bash
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put ADMIN_SESSION_SECRET
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put RESEND_API_KEY
npm run deploy
```

## DNS (remove Vercel, attach Worker)

1. **Cloudflare** → **visriva.com** → **DNS** → **Records**
2. Delete records pointing to **Vercel** (`cname.vercel-dns.com`, `76.76.21.x`, etc.) on **apex** and **www**.
3. **Workers & Pages** → **visriva-web** → **Custom domains** → add `visriva.com` and `www.visriva.com`.
4. Wait for SSL **Active**, then open `https://visriva.com`.

Until step 3, production stays at: **https://visriva-web.visriva-work.workers.dev**

## Stop Vercel

- **Vercel** → **visriva** → **Settings** → disconnect Git / pause deployments so `main` only deploys to Cloudflare.
- Optional: delete mistaken project **export-vercel-env-for-cf** if it was created during a tooling mistake.

## Verify

```bash
curl -sS https://visriva-web.visriva-work.workers.dev/api/health
curl -sS https://visriva.com/api/health   # after DNS cutover
```