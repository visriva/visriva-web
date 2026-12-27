import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { getFreeStackIntegrations } from "@/lib/integration-status";
import { requireAdmin } from "@/lib/require-admin";

export async function GET() {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  let dbLatencyMs: number | null = null;
  const supabase = createAdminClient();
  if (supabase) {
    const t0 = Date.now();
    await supabase.from("leads").select("id", { head: true, count: "exact" });
    dbLatencyMs = Date.now() - t0;
  }

  const analytics = getFreeStackIntegrations().filter((r) => r.id === "umami" || r.id === "posthog");

  return NextResponse.json(
    {
      dbLatencyMs,
      hosting: "cloudflare-workers",
      analytics,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}