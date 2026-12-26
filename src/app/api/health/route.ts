import { NextResponse } from "next/server";
import { hasAdminDatabase } from "@/lib/content-runtime";

export async function GET() {
  const supabase = hasAdminDatabase();
  const admin =
    Boolean(process.env.ADMIN_PASSWORD?.trim()) && Boolean(process.env.ADMIN_SESSION_SECRET?.trim());
  const resend = Boolean(process.env.RESEND_API_KEY?.trim());

  return NextResponse.json(
    {
      status: "ok",
      service: "visriva.com",
      mode: supabase ? "dynamic" : "degraded",
      hosting: "cloudflare-workers",
      database: supabase ? "connected" : "not_configured",
      integrations: {
        supabase,
        resend,
        admin,
      },
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}