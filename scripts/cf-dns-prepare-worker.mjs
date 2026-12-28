#!/usr/bin/env node
/**
 * Remove Vercel apex/www DNS records so Worker custom domains can attach.
 * Uses Wrangler OAuth token (zone read; delete may require dashboard if API returns 403).
 */
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const ACCOUNT_ID = "cc5ca1ab67be1061ac1e26bbe498bfea";

function token() {
  if (process.env.CLOUDFLARE_API_TOKEN?.trim()) return process.env.CLOUDFLARE_API_TOKEN.trim();
  const toml = readFileSync(join(homedir(), "Library/Preferences/.wrangler/config/default.toml"), "utf8");
  const m = toml.match(/oauth_token\s*=\s*"([^"]+)"/);
  if (!m) throw new Error("Run npx wrangler login or set CLOUDFLARE_API_TOKEN (Zone.DNS Edit)");
  return m[1];
}

async function cf(path, init = {}) {
  const resp = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const data = await resp.json();
  if (!data.success) {
    const msg = JSON.stringify(data.errors ?? data);
    throw new Error(`Cloudflare API ${path}: ${msg}`);
  }
  return data;
}

const zones = await cf(`/zones?name=visriva.com&account.id=${ACCOUNT_ID}`);
const zone = zones.result?.[0];
if (!zone) throw new Error("Zone visriva.com not found on this account.");

const records = await cf(`/zones/${zone.id}/dns_records?per_page=100`);
const targets = (records.result ?? []).filter((r) => {
  const name = r.name.replace(/\.$/, "");
  if (name !== "visriva.com" && name !== "www.visriva.com") return false;
  const content = String(r.content ?? "").toLowerCase();
  return (
    r.type === "A" ||
    r.type === "AAAA" ||
    content.includes("vercel") ||
    content.includes("64.29.") ||
    content.includes("216.198.")
  );
});

if (!targets.length) {
  console.log("No Vercel apex/www records to remove — safe to attach Worker custom domains.");
  process.exit(0);
}

console.log(`Found ${targets.length} record(s) to remove for Worker custom domain:`);
for (const r of targets) {
  console.log(`  - ${r.type} ${r.name} → ${r.content}`);
}

for (const r of targets) {
  await cf(`/zones/${zone.id}/dns_records/${r.id}`, { method: "DELETE" });
  console.log(`Deleted ${r.name}`);
}

console.log("DNS ready. Run: npm run deploy");