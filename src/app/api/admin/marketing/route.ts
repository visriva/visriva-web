import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { createAdminClient } from "@/lib/supabase-admin";
import { snapshotStart, summarizeSnapshot, type SeoKeyword, type SeoReport } from "@/lib/marketing-seo";

const WEBSITE = "visriva.com";
const PAGE_SIZE = 1000;
const MAX_PAGES = 30;
const NO_STORE = { "Cache-Control": "private, no-store, max-age=0" };

type ReportRow = {
  report_date: string;
  keyword: string;
  clicks: number | string | null;
  impressions: number | string | null;
  position: number | string | null;
};

function numberOrZero(value: number | string | null) {
  const number = Number(value ?? 0);
  return Number.isFinite(number) && number >= 0 ? number : 0;
}

function normalize(row: ReportRow): SeoKeyword {
  const clicks = numberOrZero(row.clicks);
  const impressions = numberOrZero(row.impressions);
  const position = row.position === null ? null : Number(row.position);
  return {
    keyword: row.keyword,
    clicks,
    impressions,
    ctr: impressions > 0 ? clicks / impressions : 0,
    position: position !== null && Number.isFinite(position) && position > 0 ? position : null,
  };
}

export async function GET(request: Request) {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;

  const selected = new URL(request.url).searchParams.get("date");
  if (selected !== null && !/^\d{4}-\d{2}-\d{2}$/.test(selected)) {
    return NextResponse.json({ error: "Invalid snapshot date." }, { status: 400, headers: NO_STORE });
  }

  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503, headers: NO_STORE });
  }

  try {
    const { data: latest, error: latestError } = await supabase
      .from("seo_reports").select("report_date")
      .eq("website", WEBSITE).not("keyword", "is", null)
      .order("report_date", { ascending: false }).limit(1).maybeSingle();

    if (latestError) throw latestError;
    if (!latest?.report_date) {
      const result: SeoReport = { latestDate: null, selectedDate: null, history: [], rows: [] };
      return NextResponse.json(result, { headers: NO_STORE });
    }

    // The collector stores overlapping rolling 28-day reports. Group by snapshot
    // date, never add click/impression totals across snapshots.
    const latestDate = String(latest.report_date);
    const firstDate = snapshotStart(latestDate);
    const byDate = new Map<string, SeoKeyword[]>();
    // Stable pagination avoids Supabase's default 1,000-row response cap.
    for (let page = 0; page <= MAX_PAGES; page++) {
      const { data, error } = await supabase
        .from("seo_reports")
        .select("report_date,keyword,clicks,impressions,position")
        .eq("website", WEBSITE).not("keyword", "is", null)
        .gte("report_date", firstDate).lte("report_date", latestDate)
        .order("report_date", { ascending: false }).order("id", { ascending: true })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
      if (error) throw error;
      if (page === MAX_PAGES && data?.length) {
        return NextResponse.json({ error: "Report history exceeds the dashboard's 30,000-row limit." }, { status: 422, headers: NO_STORE });
      }
      for (const row of (data ?? []) as ReportRow[]) {
        const list = byDate.get(row.report_date) ?? [];
        list.push(normalize(row));
        byDate.set(row.report_date, list);
      }
      if (!data || data.length < PAGE_SIZE) break;
    }
    const history = Array.from(byDate, ([date, rows]) => summarizeSnapshot(date, rows))
      .sort((a, b) => a.date.localeCompare(b.date));
    const selectedDate = selected ?? latestDate;
    if (!byDate.has(selectedDate)) {
      return NextResponse.json({ error: "That snapshot is not in the available 30-day history. Refresh to see the latest report." }, { status: 404, headers: NO_STORE });
    }
    const result: SeoReport = {
      latestDate,
      selectedDate,
      history,
      rows: byDate.get(selectedDate) ?? [],
    };
    return NextResponse.json(result, { headers: NO_STORE });
  } catch (error) {
    console.error("Unable to load SEO reports", error);
    return NextResponse.json({ error: "Could not read SEO reports. Check the Supabase connection and try again." }, { status: 503, headers: NO_STORE });
  }
}
