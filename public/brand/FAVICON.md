# Favicon master (visriva.com)

Canonical tab and touch icons for the public site. **Edit the repo-root masters**, then copy here:

| Master file (repo root) | Deployed copy | Use |
|-------------------------|---------------|-----|
| `favicon (32*32) .png` | `public/brand/favicon-32.png`, `public/favicon-32.png`, `public/favicon.ico`, `src/app/icon.png` | Browser tab |
| `favicon (180*180).png` | `public/brand/apple-touch-icon.png`, `public/apple-touch-icon.png`, `src/app/apple-icon.png` | Apple touch |

`src/app/layout.tsx` metadata points at `/brand/*`. After changing masters, redeploy `visriva-web` and refresh the management Worker copies under `Visriva-management/public/`.