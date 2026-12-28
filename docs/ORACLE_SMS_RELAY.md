# Oracle SMS relay (visriva-oracle)

Visriva.com runs on **Cloudflare Workers** (not Vercel). The site calls your Oracle VM over HTTPS; the VM forwards SMS to **TextBee**, **SMS Gateway for Android**, or another local gateway.

## Step 1 — Relay service on Oracle (`129.225.93.245`)

From this repo:

```bash
cd oracle-sms-relay
cp .env.example .env
# Edit RELAY_SECRET (long random), optional SMS_FORWARD_URL for your Android gateway
npm install
npm start
```

Default listen: `127.0.0.1:3001`. Endpoint: `POST /send-sms` with header `x-relay-secret` and JSON `{ "phone": "+91...", "message": "..." }`.

Without `SMS_FORWARD_URL`, the relay **logs only** (safe for testing).

## Step 2 — HTTPS on Oracle

**Option A (recommended):** `relay.visriva.com` → A record `129.225.93.245`, Caddy in front of port 3001 (see `oracle-sms-relay/Caddyfile.example`).

**Option B:** Cloudflare Tunnel on Oracle (no open ports).

**Oracle Cloud:** VCN → Security List → Ingress **TCP 80 and 443** from `0.0.0.0/0` if using Caddy directly.

Public URL example: `https://relay.visriva.com/send-sms`

## Step 3 — Secrets on Cloudflare (production)

Workers & Pages → **visriva-web** → Settings → **Variables and Secrets**:

| Name | Example |
|------|---------|
| `ORACLE_RELAY_URL` | `https://relay.visriva.com/send-sms` |
| `ORACLE_RELAY_SECRET` | same value as `RELAY_SECRET` on Oracle |

Local: `.env.local` with the same two keys.

Never put these in client-side code or `NEXT_PUBLIC_*`.

## What triggers SMS today

| Event | Message |
|-------|---------|
| New quote lead (`POST /api/leads`) | Thanks — enquiry received |
| Lead status → contacted / quoted / confirmed | Status update (admin) |
| Booking status → confirmed (if `phone` on row) | Event confirmed |

Admin test: `POST /api/admin/sms/test` with `{ "phone": "+91...", "message": "test" }` (admin session required).

Dashboard **Integrations** shows whether Oracle relay env is set.

## Android gateway forward

On Oracle, set `SMS_FORWARD_URL` to your TextBee / SMS Gateway HTTP endpoint. The relay POSTs the same `{ phone, message }` JSON (add gateway-specific env in `oracle-sms-relay` if your app needs a different shape).