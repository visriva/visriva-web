import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { createAdminClient } from "@/lib/supabase-admin";
import { DEFAULT_SETTINGS, validateSettings } from "@/lib/whatsapp-settings";

const headers = { "Cache-Control": "private, no-store, max-age=0" };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers });

export async function GET() {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;
  const db = createAdminClient();
  if (!db) return json({ error: "Database not configured." }, 503);
  const { data, error } = await db.from("whatsapp_bot_settings").select("settings,updated_at").eq("id", "default").maybeSingle();
  if (error) return json({ error: "Unable to load settings." }, 503);
  try {
    return json({ settings: data ? validateSettings(data.settings) : DEFAULT_SETTINGS, updated_at: data?.updated_at ?? null });
  } catch { return json({ error: "Saved settings need repair." }, 503); }
}

export async function PUT(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;
  if (!request.headers.get("content-type")?.startsWith("application/json")) return json({ error: "JSON required." }, 415);
  // A cross-site browser request must not be allowed to edit the bot.
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || (origin && new URL(request.url).origin !== origin)) return json({ error: "Invalid origin." }, 403);
  const db = createAdminClient();
  if (!db) return json({ error: "Database not configured." }, 503);
  let settings;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 32000) return json({ error: "Settings are too large." }, 413);
    settings = validateSettings(JSON.parse(raw));
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Invalid settings." }, 400); }
  const updated_at = new Date().toISOString();
  const { error } = await db.from("whatsapp_bot_settings").upsert({ id: "default", settings, updated_at }, { onConflict: "id" });
  if (error) return json({ error: "Unable to save settings." }, 503);
  return json({ settings, updated_at });
}
