# Visriva.com — Static to Dynamic Backend Roadmap

Repo: `github.com/visriva/visriva-web` | Cloudflare Worker: `visriva-web` | Domain: `https://visriva.com`

## Core Architecture Decisions

- **App Server:** Next.js App Router on Cloudflare Workers (OpenNext) — `src/app/api/**`, server-only `src/lib/**`, selective Server Actions for admin forms. No separate backend server.
- **Database & Storage:** Supabase Postgres + Storage (`supabase/migrations/`). Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.
- **Integrations:** Resend (`src/lib/notify.ts`, `alerts@visriva.com`), Umami / PostHog (`src/lib/analytics.ts`), UptimeRobot (`/api/health`, `/api/health/supabase`).
- **Out of Scope for v1:** Client user accounts, payment processing, full booking calendar API (WhatsApp + `leads` row + email alert covers current studio flow).

## Rollout Checklist

### Phase 0 — Stabilize Live Site (3–5 days)

- [ ] Push `main`; Cloudflare Workers Builds auto-deploy on `visriva/visriva-web`.
- [ ] Verify all production env vars on Worker `visriva-web` (`NEXT_PUBLIC_SUPABASE_*`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM`, `ALERT_EMAIL_TO`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, Umami/PostHog keys) and confirm `/admin` integrations status is green.
- [ ] Audit `supabase/migrations/` against production Supabase, apply missing migrations, and verify `/api/health/supabase`.
- [ ] Run end-to-end prod smoke test: quote submit → row in `leads` → Resend email arrives → visible in `/admin/leads`.
- [x] Write a short studio runbook (admin login, lead/QR export, Resend test, rollback/deploy steps). → `docs/STUDIO_RUNBOOK.md`

### Phase 1 — Dynamic Content as Default (5–8 days)

- [ ] Audit public reads (`site_globals`, `website_pages`, `services`, `qr_page_content`, `google_review_settings`, `event_galleries`) so published Supabase records win in production.
- [ ] Keep code fallbacks strictly for local/build environments without DB; return `503` on failed production writes.
- [ ] Standardize publish semantics and cache invalidation (`revalidatePath` / tags) across globals, pages, services, QR content, visual builder, and studio state.
- [x] Confirm Resend fires only after successful DB writes on `/api/leads` and `/api/qr/entries`.

### Phase 2 — Admin Hardening & Ops (3–5 days)

- [x] Add `middleware.ts` to reject unauthorized `/api/admin/*` (public: login, logout, visual-builder session). `/admin` UI stays gated by `AdminGate` + login form.
- [x] Add rate limiting on `POST /api/leads` and `POST /api/qr/entries` while keeping existing honeypot checks.
- [ ] Configure UptimeRobot monitors on `https://visriva.com/api/health` and `https://visriva.com/qr`.
- [ ] (Optional) Add a `notification_log` table to track Resend delivery status/errors.

### Phase 3 — UX & Form Polish (5–7 days)

- [ ] Improve quote wizard feedback and clear error states on `503` / validation issues.
- [ ] Add/refine lead status workflow in `/admin/leads` (`new` → `contacted` → `booked`).
- [ ] (Optional) Add weekly QR giveaway summary/digest notifications.

### Phase 4 — Analytics & Growth (3–5 days)

- [ ] Enable Umami/PostHog env vars in production and verify `trackEvent` across quote, WhatsApp, QR gatekeeper/unlock/giveaway, and Google review actions.
- [ ] (Optional) Add privacy-conscious server-side `lead_created` tracking.

### Phase 5 — Optional Future (2+ weeks)

- [ ] Migrate `/admin` auth from shared password + cookie to Supabase Auth / Google Sign-In (and RBAC if multiple editors join).
- [ ] Evaluate client portal or booking calendar only when manual WhatsApp + CRM workflow becomes a bottleneck.