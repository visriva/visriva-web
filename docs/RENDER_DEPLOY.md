# Render deploy access (visriva)

**Production** for visriva.com is **Cloudflare Workers** (`npm run deploy`). Render is optional (staging, preview, or backup).

## Your API key

1. [Render Dashboard](https://dashboard.render.com) → **Account Settings** → **API Keys**
2. Workspace: **My Workspace** (`visriva.work@gmail.com`)
3. For CI/scripts, grant at minimum:
   - **Services** → Read (list service IDs)
   - **Deploys** → **Run** (trigger deploys)
4. Store locally only (never commit):

```bash
export RENDER_API_KEY='rnd_...'   # paste once; do not commit
```

## List services & deploy

```bash
node scripts/render-deploy.mjs
export RENDER_SERVICE_ID=srv-xxxx
node scripts/render-deploy.mjs $RENDER_SERVICE_ID
```

Deploy a specific commit:

```bash
RENDER_COMMIT_SHA=abc123 node scripts/render-deploy.mjs srv-xxxx
```

## Create a web service (first time)

Dashboard: **New +** → **Web Service** → repo `visriva/visriva-web`, branch `main`.

Suggested settings for a **staging** instance (not production DNS):

| Setting | Value |
|--------|--------|
| Region | Singapore |
| Build | `npm ci && npm run build` |
| Start | `npm start` |
| Env | Copy from Cloudflare Worker / `.env.example` (Supabase, admin, **Resend `re_` key**) |

Use **Deploy hook** (service Settings → Deploy hook) if you want one URL and no API key in CI.

## Resend vs Render

- **Render** API keys start with `rnd_` — deploy/hosting only; **do not** set as `RESEND_API_KEY`.
- **Resend** API keys start with `re_` — set on Cloudflare: `npx wrangler secret put RESEND_API_KEY`.