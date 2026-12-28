# Fix Back4App deploy (read this if build failed on `npm run build`)

You connected the **whole `visriva-web` Next.js site**. Back4App used **Buildpacks**, ran `next build`, and failed (or would need far more than **256 MB** RAM).

The **uptime bot** lives only in this folder.

## Correct Container App settings

| Setting | Value |
|---------|--------|
| **Repository** | `visriva/visriva-web` (or a tiny repo with only `back4app-bot/`) |
| **Root directory** | `back4app-bot` |
| **Build method** | **Dockerfile** (not Buildpacks) |
| **Branch** | `main` |
| **Health check** | `/health` |
| **Port** | `8080` (or leave blank; `EXPOSE 8080` in Dockerfile) |
| **Memory** | **256 MB** |

## Environment variables

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

Optional: `MONITOR_URLS`, `POLL_INTERVAL_MS`

## After changing settings

**Redeploy**. Logs should show Docker build (`FROM node:20-alpine`), not “Detecting your app's stack” + `npm run build`.

## If you meant to host visriva.com

Do **not** use Back4App Containers for the main site — production is **Cloudflare Workers** (`npm run deploy`). Back4App is only for this optional sidecar bot.