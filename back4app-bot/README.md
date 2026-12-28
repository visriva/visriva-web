# Visriva uptime bot (Back4App Containers)

Tiny **Node.js** process (no npm dependencies) that:

- Polls `https://visriva.com/api/health` and `/api/health/supabase`
- Sends **Telegram** alerts on down/up
- Answers `/ping`, `/status`, `/help` in your chat
- Exposes `GET /health` for Back4App load balancer checks

Designed for **≤ 256 MB RAM** on [Back4App Container Apps](https://www.back4app.com) (Alpine + single Node file).

## 1. GitHub repo

**Option A — separate repo (recommended for Back4App):**

```bash
cd back4app-bot
git init
git add Dockerfile index.mjs package.json README.md .env.example .dockerignore
git commit -m "feat: Visriva uptime bot for Back4App Containers"
git remote add origin git@github.com:YOUR_USER/visriva-uptime-bot.git
git push -u origin main
```

**Option B — monorepo:** In Back4App, set the **root directory** to `back4app-bot` when linking `visriva/visriva-web`.

## 2. Telegram setup

1. Open [@BotFather](https://t.me/BotFather) → `/newbot` → copy **token**.
2. Message your bot once, then get **chat id**:
   - `https://api.telegram.org/bot<TOKEN>/getUpdates` → `message.chat.id`
   - Or use @userinfobot in the same chat where the bot should post.

## 3. Back4App Container App

1. [Sign up](https://www.back4app.com) (no card for free tier).
2. **Create** → **Container App** → connect the GitHub repo (or subfolder).
3. Build: **Dockerfile** at repo root (this folder).
4. **Environment variables** (App settings):

   | Variable | Required |
   |----------|----------|
   | `TELEGRAM_BOT_TOKEN` | Yes |
   | `TELEGRAM_CHAT_ID` | Yes |
   | `MONITOR_URLS` | No |
   | `POLL_INTERVAL_MS` | No |
   | `PORT` | Set by Back4App (container listens on `process.env.PORT`) |

5. **Deploy**. Keep **memory at 256 MB** (or lowest tier) — this image uses ~30–50 MB RSS.

## 4. Local test

```bash
cp .env.example .env
# export TELEGRAM_* then:
node --env-file=.env index.mjs
# curl http://localhost:8080/health
```

## 5. Docker test

```bash
docker build -t visriva-uptime-bot .
docker run --rm -p 8080:8080 \
  -e TELEGRAM_BOT_TOKEN=... \
  -e TELEGRAM_CHAT_ID=... \
  visriva-uptime-bot
```

## Swap for another bot

Replace `index.mjs` with your bot logic; keep a small `http.createServer` on `PORT` so the container stays healthy. Avoid large frameworks on the free tier.