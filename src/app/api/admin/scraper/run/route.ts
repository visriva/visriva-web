import { NextResponse } from "next/server";
import { sendScrapeCompleteEmail } from "@/lib/email-notifications";
import { runGmapsScrape } from "@/lib/gmaps-scraper-service";
import { requireAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  let body: { query?: string; location?: string; depth?: number; notifyEmail?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const query = typeof body.query === "string" ? body.query.trim() : "";
  const location = typeof body.location === "string" ? body.location.trim() : "";
  if (!query || !location) {
    return NextResponse.json({ error: "Missing query or location." }, { status: 400 });
  }

  try {
    const { meta, results } = await runGmapsScrape({
      query,
      location,
      depth: typeof body.depth === "number" ? body.depth : 1,
    });

    const downloadPath = `/api/admin/scraper/download?jobId=${encodeURIComponent(meta.jobId)}`;
    let email: { sent: boolean; skipped?: boolean; error?: string } = { sent: false, skipped: true };
    if (body.notifyEmail?.trim()) {
      const mail = await sendScrapeCompleteEmail(
        body.notifyEmail.trim(),
        meta.query,
        meta.location,
        meta.resultCount,
        downloadPath,
      );
      email = mail.ok ? { sent: true } : { sent: false, skipped: mail.skipped, error: mail.error };
    }

    return NextResponse.json({
      jobId: meta.jobId,
      resultCount: meta.resultCount,
      searchLine: meta.searchLine,
      results: results.slice(0, 10).map((r) => ({
        name: r.name,
        address: r.address,
        rating: r.rating,
        phone: r.phone,
        website: r.website,
        category: r.category,
      })),
      email,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scrape failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ message: "POST with { query, location } to start a scrape." });
}