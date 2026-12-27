import { NextResponse } from "next/server";
import type { PublishStatus } from "@/lib/services-types";
import { requireAdmin } from "@/lib/require-admin";
import { setServicePublishStatus } from "@/lib/admin-service-mutate";

const allowed: PublishStatus[] = ["draft", "preview", "published", "archived"];

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  const body = (await request.json().catch(() => null)) as {
    ids?: string[];
    publish_status?: string;
  } | null;

  const ids = Array.isArray(body?.ids) ? body!.ids.filter((id) => typeof id === "string").slice(0, 50) : [];
  const publish_status = String(body?.publish_status ?? "") as PublishStatus;
  if (!ids.length) return NextResponse.json({ error: "No ids provided." }, { status: 400 });
  if (!allowed.includes(publish_status)) {
    return NextResponse.json({ error: "Invalid publish status." }, { status: 400 });
  }

  let updated = 0;
  const errors: string[] = [];
  for (const id of ids) {
    const result = await setServicePublishStatus(id, publish_status);
    if ("error" in result) errors.push(`${id}: ${result.error}`);
    else updated += 1;
  }

  return NextResponse.json({ ok: errors.length === 0, updated, errors });
}