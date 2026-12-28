#!/usr/bin/env node
/**
 * Trigger a Render deploy with RENDER_API_KEY (Account Settings → API keys).
 * Usage:
 *   export RENDER_API_KEY=rnd_...
 *   node scripts/render-deploy.mjs [serviceId]
 *   RENDER_SERVICE_ID=srv-... node scripts/render-deploy.mjs
 */
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const key = process.env.RENDER_API_KEY?.trim();
const serviceId = process.argv[2]?.trim() || process.env.RENDER_SERVICE_ID?.trim();

if (!key) {
  console.error("Set RENDER_API_KEY (Render dashboard → Account Settings → API Keys).");
  process.exit(1);
}

async function api(path, init) {
  const resp = await fetch(`https://api.render.com/v1${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${key}`,
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const text = await resp.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!resp.ok) throw new Error(`Render API ${resp.status}: ${typeof data === "object" ? JSON.stringify(data) : data}`);
  return data;
}

if (!serviceId) {
  const list = await api("/services?limit=50");
  const rows = Array.isArray(list) ? list.map((r) => r.service ?? r) : [];
  if (!rows.length) {
    console.log("No Render services in this workspace yet.");
    console.log("Create one: Dashboard → New → Web Service → Connect github.com/visriva/visriva-web");
    console.log("Then: export RENDER_SERVICE_ID=srv-xxx && node scripts/render-deploy.mjs");
    process.exit(0);
  }
  console.log("Render services:\n");
  for (const s of rows) {
    console.log(`  ${s.id}  ${s.name}  (${s.type})  ${s.serviceDetails?.url ?? "—"}`);
  }
  console.log("\nDeploy: node scripts/render-deploy.mjs <serviceId>");
  process.exit(0);
}

const body = process.env.RENDER_COMMIT_SHA ? { commitId: process.env.RENDER_COMMIT_SHA.trim() } : {};
const deploy = await api(`/services/${serviceId}/deploys`, { method: "POST", body: JSON.stringify(body) });
const id = deploy?.id ?? deploy?.deploy?.id ?? JSON.stringify(deploy);
console.log(`Deploy started for ${serviceId}: ${id}`);