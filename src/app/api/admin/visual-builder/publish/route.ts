import { NextResponse } from "next/server";
import { publishVisualBuilderDraft } from "@/lib/visual-builder";
import { revalidateLiveSite } from "@/lib/revalidate-live-site";
import { EMPTY_VISUAL_STATE, type VisualBuilderPageKey, type VisualBuilderState } from "@/lib/visual-builder-types";
import { requireAdmin } from "@/lib/require-admin";

const ALLOWED = new Set<VisualBuilderPageKey>(["home", "services", "qr", "reviews"]);

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  const body = (await request.json().catch(() => null)) as {
    pageKey?: string;
    state?: VisualBuilderState;
  } | null;

  const pageKey = body?.pageKey;
  if (!pageKey || !ALLOWED.has(pageKey as VisualBuilderPageKey)) {
    return NextResponse.json({ error: "Unknown page." }, { status: 400 });
  }

  const state = body?.state ?? EMPTY_VISUAL_STATE;

  try {
    await publishVisualBuilderDraft(pageKey as VisualBuilderPageKey, state);

    revalidateLiveSite(pageKey === "home" ? { slug: "home" } : undefined);

    return NextResponse.json({ ok: true, pageKey, syncedAt: new Date().toISOString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Publish failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}