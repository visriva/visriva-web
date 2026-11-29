# Visriva

Marketing site for **Visriva** — corporate event stations in Bengaluru (photo booths, AI & merchandise, games & VR). Built with **Next.js 16** (App Router), **TypeScript**, **Tailwind CSS v4**, and **Supabase** for quote leads.

**Production hosting:** [Cloudflare Workers](https://developers.cloudflare.com/workers/) (OpenNext) — not Vercel.

| Environment | URL |
|-------------|-----|
| Production (target) | `https://visriva.com` |
| Worker preview | `https://visriva-web.visriva-work.workers.dev` |

## Local development

```bash
npm install
cp .env.example .env.local
# fill .env.local (see below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

Copy `.env.example` to `.env.local` and set:

| Variable | Required | Purpose |
|----------|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | Yes (prod) | Canonical URL for metadata, sitemap, robots (`https://visriva.com`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Recommended | `wa.me` link after quote submit |
| `NEXT_PUBLIC_SUPABASE_URL` | For saved leads | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | For saved leads | Inserts leads server-side only — never expose to the client |
| `ADMIN_PASSWORD` | For `/admin` | Simple studio password for lead inbox |
| `ADMIN_SESSION_SECRET` | For `/admin` | Cookie signing secret |
| `NEXT_PUBLIC_GSTIN`, social URLs | Optional | Footer and contact |

Apply the SQL in `supabase/migrations/20261106153000_leads_and_services.sql` in the Supabase SQL editor (or CLI) before expecting inserts to succeed.

## Deploy (Cloudflare Workers)

This app is **Next.js with APIs and admin** — use **Workers & Pages** with **OpenNext** (`wrangler.jsonc` in repo).

### GitHub + automatic builds

Repo: [github.com/visriva/visriva-web](https://github.com/visriva/visriva-web) — push `main`.

1. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Compute & AI** → **Workers & Pages** → **visriva-web** (or create → **Connect to Git** → `visriva/visriva-web`).
2. **Build command:** `npx opennextjs-cloudflare build`
3. **Deploy command:** `npm run deploy`
4. **Build output:** leave empty (not `public` / `dist`).

Do **not** use `npm run build` only — that creates `.next`, not `.open-next/worker.js`.

### Environment variables (Production)

**Workers & Pages** → **visriva-web** → **Settings** → **Variables and Secrets** — mirror [`.env.example`](.env.example).

Or from a local `.env.local` (never commit):

```bash
npx wrangler secret bulk .env.local
```

### Custom domain (`visriva.com`) — cut over from Vercel

1. **Vercel:** disable auto-deploy or delete the `visriva` project so nothing repoints DNS.
2. **Cloudflare DNS:** delete Vercel targets (`cname.vercel-dns.com`, Vercel A/CNAME on apex + `www`).
3. **Workers & Pages** → **visriva-web** → **Custom domains** → add `visriva.com` and `www.visriva.com` (Wrangler will create records).
4. Set `NEXT_PUBLIC_SITE_URL=https://visriva.com` on the Worker, then `npm run deploy` or push `main`.

### Local deploy

```bash
npx wrangler login   # once per machine
npm run deploy
```

## GitHub

```bash
git remote add origin https://github.com/visriva/visriva-web.git
git push -u origin main
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Next.js build (`next build`, local check) |
| `npm run cf:build` | OpenNext bundle for Cloudflare |
| `npm run deploy` | Build + deploy Worker |
| `npm run start` | `next start` locally |
| `npm run lint` | ESLint |

## License

Private — Visriva. All rights reserved.