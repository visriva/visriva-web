# Supabase projects (do not merge)

Visriva uses **two separate Supabase projects**. They must never share URLs or keys.

| App | Host / path | Supabase project ref | Purpose |
|-----|-------------|----------------------|---------|
| **visriva-web** | `visriva.com` (Worker `visriva-web`) | `xrscmgmfqzknjktxwqqb` | Public site CMS, leads, galleries, QR content, admin studio data |
| **Visriva-management** | `visriva.com/management` (separate Worker) | `wojeghstkriofddhkdln` | Founder/worker auth, events, expenses, payments, reports |

## Rules

- Set **Cloudflare Worker secrets per worker** — do not copy `NEXT_PUBLIC_SUPABASE_*` from web into management (or the reverse).
- Management auth cookies are scoped to `/management` only; public site Supabase sessions are unrelated.
- This repo (`visriva-web`) only talks to **`xrscmgmfqzknjktxwqqb`**. Management code lives in **`Arpitha-creates/Visriva-management`** (or your management deploy tree).

## If login breaks after a deploy

1. Confirm which URL you use: `/admin` (password CMS) vs `/management/login` (email Supabase).
2. In Cloudflare → correct Worker → Settings → Variables, verify the project ref in `NEXT_PUBLIC_SUPABASE_URL` matches the table above.