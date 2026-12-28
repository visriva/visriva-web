import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { deleteServiceRows } from "@/lib/admin-service-mutate";

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  const body = (await request.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids.map((id) => String(id)) : [];
  if (!ids.length) return NextResponse.json({ error: "Choose at least one service." }, { status: 400 });

  const result = await deleteServiceRows(ids);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });

  return NextResponse.json({ ok: true, deleted: result.deleted });
}