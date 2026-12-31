# Visriva customer assistant

The existing WhatsApp Cloud API and OpenBSP Instagram bridge stay in place. The shared deterministic engine reads the active, published website catalogue on every answer; owner-approved overrides take priority. It is not a generative AI model.

## Backend
- The additive sales_assistant migration creates admin-only settings and unresolved-question tables. RLS is enabled and anon/authenticated roles have no table access.
- Deploy the Edge Function named visriva-sales-assistant with `ops/whatsapp/sales-edge-entry.mjs` as index.mjs and `src/lib/sales-assistant/engine.mjs` as engine.mjs. Authenticate using the original lead key and configure its SHA-256 fingerprint via VISRIVA_SALES_KEY_SHA256 (or the deployment-only placeholder). Never commit the fingerprint or key. Custom authentication is required; the gateway JWT check is disabled.
- The function is deployed separately, not through the website build.

## Website and server
1. Build and deploy the website using the existing Cloudflare deployment workflow. Open /admin/whatsapp. Keep channel switches disabled/draft first.
2. On the Oracle server, run `bash install-sales-assistant.sh` (from this directory or copy the self-contained installer to the server). It verifies the existing key against the new endpoint and prepares backed-up changes. It does not restart PM2.
3. Run `pm2 restart wa-bot && pm2 list`. Check both existing services remain online.
4. Use the dashboard test conversation to approve known answers and enter package rules (especially custom AI Photo Booth). Save, enable WhatsApp, and test using a separate customer account. Enable Instagram automation only after testing owner-only IG DRAFT. New DMs after arming are polled every 20 seconds; unknown questions are left for manual review, not sent automatically.
5. A review entry is redacted for common identifiers and excludes sender IDs; resolving it teaches future answers but does not automatically contact the original customer. Review the channel inbox for customer follow-ups. Do not paste customer personal data in shared knowledge.

## Test
`node --test ops/whatsapp/sales-engine.test.mjs`

The installer prints a backup and rollback command. Existing content studio, webhook signature validation, consent, opt-outs, analytics and lead submission are retained. No additional paid inference service is required.
