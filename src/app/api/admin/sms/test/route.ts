import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { isOracleSmsConfigured, sendViaOracle } from "@/lib/sms";

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  if (!isOracleSmsConfigured()) {
    return NextResponse.json({ error: "Set ORACLE_RELAY_URL and ORACLE_RELAY_SECRET on the Worker." }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as { phone?: string; message?: string } | null;
  const phone = body?.phone?.trim() ?? "";
  const message = body?.message?.trim() ?? "Visriva SMS test — relay is working.";
  if (!phone) {
    return NextResponse.json({ error: "phone is required." }, { status: 400 });
  }

  const result = await sendViaOracle(phone, message);
  if (!result.ok) {
    return NextResponse.json({ error: result.error ?? "Send failed", status: result.status }, { status: 502 });
  }

  return NextResponse.json({ ok: true, status: result.status });
}