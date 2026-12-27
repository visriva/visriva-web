import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { readJobCsv } from "@/lib/gmaps-scraper-service";
import { requireAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  const jobId = new URL(request.url).searchParams.get("jobId");

  try {
    let id = jobId;
    if (!id) {
      const latest = await readFile(join(process.cwd(), "gmaps-output", "jobs", "latest.json"), "utf8");
      id = (JSON.parse(latest) as { jobId: string }).jobId;
    }
    if (!id) return NextResponse.json({ error: "No job id." }, { status: 400 });

    const { meta, csv } = await readJobCsv(id);
    const slug = `${meta.query.replace(/\W+/g, "-").slice(0, 40)}-${meta.location.replace(/\W+/g, "-").slice(0, 40)}`.toLowerCase();

    return new NextResponse(new Uint8Array(csv), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="gmaps-${slug || "results"}.csv"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "CSV not found. Run a scrape first." }, { status: 404 });
  }
}