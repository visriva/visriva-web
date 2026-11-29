#!/usr/bin/env node
/**
 * Pull Vercel production env for project `visriva` and upload to Worker `visriva-web`.
 * Does not print secret values.
 */
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const PROJECT_ID = "prj_CfZXEcJ4ORCoVnWhpweRfgDloWyU";
const TEAM_ID = "team_w9j7ASumU1dSZaPDIbE5XJeX";
const SKIP = new Set([
  "VERCEL",
  "VERCEL_ENV",
  "VERCEL_URL",
  "VERCEL_TARGET_ENV",
  "VERCEL_OIDC_TOKEN",
  "VERCEL_GIT_COMMIT_AUTHOR_LOGIN",
  "VERCEL_GIT_COMMIT_AUTHOR_NAME",
  "VERCEL_GIT_COMMIT_MESSAGE",
  "VERCEL_GIT_COMMIT_REF",
  "VERCEL_GIT_COMMIT_SHA",
  "VERCEL_GIT_PREVIOUS_SHA",
  "VERCEL_GIT_PROVIDER",
  "VERCEL_GIT_PULL_REQUEST_ID",
  "VERCEL_GIT_REPO_ID",
  "VERCEL_GIT_REPO_OWNER",
  "VERCEL_GIT_REPO_SLUG",
  "NX_DAEMON",
  "TURBO_CACHE",
  "TURBO_DOWNLOAD_LOCAL_ENABLED",
  "TURBO_REMOTE_ONLY",
  "TURBO_RUN_SUMMARY",
  "CLOUDFLARE_ACCOUNT_ID",
  "CLOUDFLARE_API_TOKEN",
]);

const KEYS = [
  "ADMIN_PASSWORD",
  "ADMIN_SESSION_SECRET",
  "SUPABASE_SERVICE_ROLE_KEY",
  "RESEND_API_KEY",
  "RESEND_FROM",
  "ALERT_EMAIL_TO",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_WHATSAPP_NUMBER",
  "NEXT_PUBLIC_PHONE_DISPLAY",
  "NEXT_PUBLIC_PHONE_TEL",
  "NEXT_PUBLIC_CONTACT_EMAIL",
  "NEXT_PUBLIC_INSTAGRAM_URL",
  "NEXT_PUBLIC_LINKEDIN_URL",
  "NEXT_PUBLIC_GSTIN",
  "NEXT_PUBLIC_UMAMI_SCRIPT_URL",
  "NEXT_PUBLIC_UMAMI_WEBSITE_ID",
  "NEXT_PUBLIC_POSTHOG_KEY",
  "NEXT_PUBLIC_POSTHOG_HOST",
];

const authPath = join(homedir(), "Library/Application Support/com.vercel.cli/auth.json");
const auth = JSON.parse(readFileSync(authPath, "utf8"));
const token = auth.token;
if (!token) throw new Error("Vercel auth token missing — run vercel login");

const url = `https://api.vercel.com/v9/projects/${PROJECT_ID}/env?decrypt=true&teamId=${TEAM_ID}`;
const resp = await fetch(url, {
  headers: { Authorization: `Bearer ${token}` },
});
const data = await resp.json();
if (!resp.ok) throw new Error(`Vercel API ${resp.status}: ${JSON.stringify(data)}`);

const byKey = new Map();
for (const row of data.envs ?? []) {
  if (!row.key || SKIP.has(row.key)) continue;
  if (row.target && !row.target.includes("production")) continue;
  const value = row.value ?? row.decrypted ?? "";
  if (!value || value === "[SENSITIVE]") continue;
  if (!byKey.has(row.key)) byKey.set(row.key, value);
}

const defaults = {
  NEXT_PUBLIC_SITE_URL: "https://visriva.com",
  NEXT_PUBLIC_WHATSAPP_NUMBER: "918884484828",
  NEXT_PUBLIC_PHONE_DISPLAY: "+91 88844 84828",
  NEXT_PUBLIC_PHONE_TEL: "+918884484828",
  NEXT_PUBLIC_CONTACT_EMAIL: "visriva.work@gmail.com",
  NEXT_PUBLIC_INSTAGRAM_URL: "https://www.instagram.com/visriva.co",
  NEXT_PUBLIC_LINKEDIN_URL: "https://www.linkedin.com/company/visriva",
  NEXT_PUBLIC_SUPABASE_URL: "https://xrscmgmfqzknjktxwqqb.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhyc2NtZ21mcXprbmprdHh3cXFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQyNDE5NjksImV4cCI6MjEwOTgxNzk2OX0.FhVSilF5q2dpnqsT923bha1bgNk6hZiVBs7a7Kw9vD0",
  ALERT_EMAIL_TO: "visriva.work@gmail.com",
  RESEND_FROM: "Visriva Alerts <alerts@visriva.com>",
};

const lines = [];
for (const key of KEYS) {
  const value = byKey.get(key) ?? defaults[key];
  if (!value) continue;
  lines.push(`${key}=${value}`);
}

const out = join(process.cwd(), ".env.cloudflare.migrate");
writeFileSync(out, `${lines.join("\n")}\n`, "utf8");
console.log(`Wrote ${lines.length} variables to .env.cloudflare.migrate`);

execSync(`npx wrangler secret bulk "${out}"`, {
  stdio: "inherit",
  cwd: process.cwd(),
});
unlinkSync(out);
console.log("Uploaded secrets to visriva-web.");