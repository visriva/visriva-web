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
4. Use the dashboard test conversation to approve known answers and enter package rules (especially custom AI Photo Booth). Save, enable WhatsApp, and test using a separate customer account. Enable Instagram automation only after testing owner-only IG DRAFT. New DMs after arming are polled every 20 seconds; unknown questions are left for manual review, not sent automatically. The v2 installer is compatible with both the original bridge and the first shared assistant upgrade.
5. A review entry is redacted for common identifiers and excludes sender IDs; resolving it teaches future answers but does not automatically contact the original customer. Review the channel inbox for customer follow-ups. Do not paste customer personal data in shared knowledge.

## Test
`node --test ops/whatsapp/sales-engine.test.mjs`

The installer prints a backup and rollback command. Existing content studio, webhook signature validation, consent, opt-outs, analytics and lead submission are retained. No additional paid inference service is required.


## Conversation controls (v2)
- The private OpenBSP owner and the two existing content approvers never receive customer prompts. Regular text can be held in memory for 10 minutes; it is not sent to the knowledge API until they explicitly ask “What to reply?” or “Draft a reply: …”. Drafts are private and do not send a customer message. Existing CONTENT and IG commands are preserved.
- Unrelated customer messages, standalone acknowledgments, unknown requests and failed live lookups produce no repetitive fallback or reserve link. The legacy booking intake only starts on explicit BOOK NOW. Relevant unresolved questions go to the review queue; human handoffs permanently pause that contact.
- Customers requesting HUMAN are put on a persistent human-only hold without an automatic acknowledgment. An authorized reviewer can explicitly use HUMAN WA <country-code-and-number>. The configured OpenBSP owner can use IG HUMAN <ID>; an explicit IG REPLY also enforces takeover. On WhatsApp, external manually sent replies are not necessarily visible to the inbound webhook; use HUMAN WA before handling a customer manually.
- Holds, even after START, persist across restarts in the private server folder .sales-guard. There is no automatic resume command. Identical automatic replies or previously shared links are suppressed for 24 hours. A human is responsible for any further communication.
- Existing WhatsApp STOP opt-out and CRM sync remain separate. No phone numbers, customer content or links are persisted by the reply guard (only hashed conversation identifiers, reply/link hashes and timestamps).


## Live service recognition (v3)
Use `upgrade-service-recognition.sh` on a server with the v2 conversation guard. It verifies the authenticated vocabulary endpoint and a private service draft, backs up the four changed modules and does not touch private conversation state. Restart only after it succeeds. Fresh installs of the full installer also include the vocabulary patch. The bot accepts short service names and common spelling variants, reads the active catalogue and owner-approved knowledge aliases, and caches recognition terms for 60 seconds. It checks unusual terms locally without forwarding unrelated customer messages. Mug printing and block printing are recognized, but a price is never inferred from a different package. Inactive/unpriced services require confirmation. Published package summaries accompany approved rates. 

## Owner-managed services and keywords
The Customer assistant → Services & keywords tab imports active published website services on each request. Add aliases to those services or add up to 40 bot-only services with an approved description and optional starting estimate. Bot-only services never create or modify a public catalogue listing. Rates & extras can override either kind of service; Knowledge handles additional approved payment, policy, and FAQ answers. Save settings to use the latest values in both channel engines. With the v3 vocabulary adapter installed, new custom phrases become eligible within about 60 seconds without restarting PM2; existing human holds remain locked. The 400 distinct custom phrase limit keeps owner terms within the existing bounded vocabulary. No starting price means a human quote is needed. Test conversation uses unsaved edits without contacting customers.

## Dashboard customer modes (v4)
Install `upgrade-dashboard-modes.sh` on a v2 or v3 bot, then restart PM2 once; the upgrade includes the earlier recognition update. The main dashboard has separate global Human/AI buttons and a recent customer list (masked phone suffix or short Instagram conversation ID). The admin can also enter a complete WhatsApp number; only its SHA-256 hash and last four digits are stored. Global Human mode overrides every customer and prevents automatic booking prompts as well as smart answers. New messages register without forwarding message text to mode checks. An explicit, newer admin AI switch is the only way to release a previous human hold; customer STOP/opt-out, reply deduplication, owner-only drafts, and manual sends remain independent. Instagram automation processes only new eligible messages after arming and never deliberately replays messages from before the relevant AI switch. Network errors suppress sends. A send already queued with the messaging platform cannot be recalled. The database migration and Edge deployment must precede this installer and new website deployment. Test greeting `hello visriva`, customer-specific switches, global pause, and owner draft permissions before enabling production replies.

## Live preview and natural follow-up replies
The administrator's Test reply uses the same deployed Edge engine as WhatsApp and Instagram through a separate service-role-authenticated, read-only preview action. Draft settings are validated and used only for that request; nothing is saved, sent or recorded. The existing bot-key API is unchanged. The base-city FAQ remains owner-editable, and informal location phrases are exported to the live recognition vocabulary. The assistant remembers the services it has quoted across the conversation, so a later price-only question can receive a shorter, recalculated estimate without repeating the sales pitch. Identical responses and repeated URLs remain protected by the existing VPS guard. The one website deployment enables future engine updates to appear in the test preview automatically.
