import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { createAdminClient } from "@/lib/supabase-admin";

const STATUSES = new Set(["new", "contacted", "quoted", "confirmed", "closed"]);

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  const body = (await request.json().catch(() => null)) as {
    ids?: string[];
    action?: "status" | "delete";
    status?: string;
  } | null;

  const ids = Array.isArray(body?.ids) ? body!.ids.filter((id) => typeof id === "string" && id.length > 0).slice(0, 100) : [];
  if (!ids.length) return NextResponse.json({ error: "No ids provided." }, { status: 400 });

  const supabase = createAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });

  if (body?.action === "delete") {
    const { error } = await supabase.from("leads").delete().in("id", ids);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, deleted: ids.length });
  }

  if (body?.action === "status") {
    const status = body.status?.trim();
    if (!status || !STATUSES.has(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    const { data, error } = await supabase.from("leads").update({ status }).in("id", ids).select("id");
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, updated: data?.length ?? 0 });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}