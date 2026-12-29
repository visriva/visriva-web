import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { createAdminClient } from "@/lib/supabase-admin";
import { MARKETING_CHANNELS, type ChannelReport, type ChannelSnapshot } from "@/lib/marketing-channels";

const NO_STORE = { "Cache-Control": "private, no-store, max-age=0" };

export async function GET() {
  const gate = await requireAdmin();
  if (gate.response) return gate.response;
  const supabase = createAdminClient();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503, headers: NO_STORE });
  const channels: ChannelReport[] = await Promise.all(MARKETING_CHANNELS.map(async (channel) => {
    try {
      const { data, error } = await supabase.from("marketing_channel_reports")
        .select("report_date,period_start,period_end,account_label,metrics,collected_at")
        .eq("source", channel.id)
        .order("report_date", { ascending: false }).limit(30);
      if (error) throw error;
      const snapshots: ChannelSnapshot[] = (data ?? []).map(row => {
        const metrics: Record<string, number> = {};
        for (const metric of channel.metrics) {
          const value = row.metrics?.[metric.key];
          if (typeof value === "number" && Number.isFinite(value) && value >= 0) metrics[metric.key] = value;
        }
        return { report_date: row.report_date, period_start: row.period_start, period_end: row.period_end, account_label: row.account_label, metrics, collected_at: row.collected_at };
      }).filter(row => Object.keys(row.metrics).length > 0);
      return { source: channel.id, snapshots };
    } catch (error) {
      console.error("Marketing channel query failed:", channel.id, error);
      return { source: channel.id, snapshots: [], unavailable: true };
    }
  }));
  return NextResponse.json({ channels }, { headers: NO_STORE });
}
