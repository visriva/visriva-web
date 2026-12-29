"use client";

import { useEffect, useState } from "react";
import { Activity, MapPinned, Instagram, Users, RefreshCw, MessageSquareText } from "lucide-react";
import { MARKETING_CHANNELS, type ChannelReport } from "@/lib/marketing-channels";
import { adminSagePanel, adminSageTitle, adminSageKicker } from "@/lib/admin-editorial-ui";

const icons = { ga4: Activity, gbp: MapPinned, instagram: Instagram, facebook: Users, whatsapp: MessageSquareText };
const fmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
function date(value: string) { return dateFmt.format(new Date(value + "T00:00:00Z")); }

export function AdminMarketingChannels({ onlySocial = false }: { onlySocial?: boolean }) {
  const [reports, setReports] = useState<ChannelReport[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/marketing/channels", { credentials: "same-origin", cache: "no-store", signal: controller.signal });
        if (!res.ok) throw new Error("Unable to read channel reports.");
        const body = await res.json();
        if (!controller.signal.aborted) setReports(body.channels ?? []);
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Unable to read channel reports.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [refresh]);

  return (
    <section className="space-y-4" aria-busy={loading}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={adminSageKicker}>Marketing channels</p>
          <h2 className={`mt-1 text-3xl ${adminSageTitle}`}>{onlySocial ? "Social channels" : "Traffic, local & social"}</h2>
        </div>
        <button type="button" onClick={() => setRefresh(v => v + 1)} disabled={loading} className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-[#203F30] bg-[#DCE8DF] px-4 py-2 text-xs font-semibold text-[#203F30] disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden /> Refresh channels
        </button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-[#C9A227] bg-[#F4F0DF] px-4 py-3 text-sm text-[#6d5710]">{error}</p>}
      <div className="grid gap-5 xl:grid-cols-2">
        {MARKETING_CHANNELS.filter(channel => !onlySocial || ["facebook", "instagram", "whatsapp"].includes(channel.id)).map(channel => {
          const Icon = icons[channel.id];
          const report = reports.find(r => r.source === channel.id);
          const snapshot = report?.snapshots[0];
          const primary = channel.metrics.find(m => snapshot && typeof snapshot.metrics[m.key] === "number");
          const trend = primary && report ? report.snapshots.slice(0, 12).reverse().filter(s => typeof s.metrics[primary.key] === "number") : [];
          const largest = primary ? Math.max(1, ...trend.map(s => s.metrics[primary.key])) : 1;
          return (
            <article key={channel.id} className={adminSagePanel}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#203F30]/15 p-5">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#DCE8DF] text-[#0B5A3D]"><Icon className="h-5 w-5" aria-hidden /></span>
                  <div>
                    <h3 className="text-lg font-semibold text-[#203F30]">{channel.name}</h3>
                    <p className="mt-1 text-xs text-[#4d6358]">{channel.description}</p>
                  </div>
                </div>
                <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${snapshot ? "border-[#91b59d] bg-[#DCE8DF] text-[#0B5A3D]" : "border-[#C9A227]/50 bg-[#F4F0DF] text-[#6d5710]"}`}>
                  {snapshot ? "Report received" : loading ? "Loading" : report?.unavailable || error ? "Unavailable" : "Awaiting first sync"}
                </span>
              </div>
              <div className="p-5">
                {snapshot ? (
                  <>
                    <p className="mb-4 text-xs text-[#4d6358]">{snapshot.account_label} · {snapshot.period_start && snapshot.period_end ? `${date(snapshot.period_start)} – ${date(snapshot.period_end)}` : channel.id === "whatsapp" ? "Daily activity" : "Account snapshot"} · Saved {date(snapshot.report_date)}</p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {channel.metrics.map(m => {
                        const value = snapshot.metrics[m.key];
                        return <div className="rounded-xl border border-[#203F30]/15 bg-[#DCE8DF]/30 p-3" key={m.key}>
                          <p className="text-xs text-[#4d6358]">{m.label}</p>
                          <p className="mt-1 font-display text-2xl tabular-nums text-[#203F30]">{typeof value === "number" ? "percent" in m && m.percent ? fmt.format(value * 100) + "%" : fmt.format(value) : "—"}</p>
                        </div>;
                      })}
                    </div>
                    {primary && trend.length > 1 && (
                      <div className="mt-5 border-t border-[#203F30]/15 pt-4">
                        <p className="text-xs font-semibold text-[#4d6358]">{primary.label} across saved snapshots</p>
                        <div className="mt-2 flex h-24 items-end gap-1" role="img" aria-label={trend.map(s => `${date(s.report_date)}: ${fmt.format(s.metrics[primary.key])}`).join(", ")}>
                          {trend.map(s => <div key={s.report_date} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${date(s.report_date)}: ${fmt.format(s.metrics[primary.key])}`}>
                            <div className="w-full rounded-t bg-[#0B5A3D]/80" style={{ height: Math.max(s.metrics[primary.key] > 0 ? 2 : 0, (s.metrics[primary.key] / largest) * 68) }} />
                            <span className="text-[9px] text-[#4d6358]">{date(s.report_date)}</span>
                          </div>)}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#203F30]/25 p-4 text-sm text-[#4d6358]">
                    {loading ? "Checking saved reports…" : report?.unavailable || error ? "The reports could not be read. Retry using Refresh channels." : "No saved data yet. Authorize the account and run its n8n collector to populate this channel."}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
