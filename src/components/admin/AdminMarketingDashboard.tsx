"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, Search, MousePointerClick, Eye, RefreshCw, ArrowUpRight } from "lucide-react";
import { AdminMarketingChannels } from "@/components/admin/AdminMarketingChannels";
import { adminSagePanel, adminSageKicker, adminSageTitle, adminSageKpi } from "@/lib/admin-editorial-ui";
import type { SeoKeyword, SeoReport, SeoSnapshot } from "@/lib/marketing-seo";

const number = new Intl.NumberFormat("en-IN");
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const formatDate = (date: string) => dateFormat.format(new Date(date + "T00:00:00Z"));
const percent = (value: number) => (value * 100).toFixed(2) + "%";
const position = (value: number | null) => value === null ? "—" : value.toFixed(1);
const button = "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border-2 border-[#203F30] bg-[#DCE8DF] px-4 py-2 text-xs font-semibold text-[#203F30] hover:bg-[#c8dece] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5A3D] disabled:cursor-not-allowed disabled:opacity-50";
const field = "min-h-10 rounded-lg border border-[#203F30]/35 bg-[#F8F7EF] px-3 py-2 text-sm text-[#203F30] focus-visible:outline-2 focus-visible:outline-[#0B5A3D]";
const PAGE_SIZE = 20;
type Metric = "clicks" | "impressions";
type Sort = "impressions" | "clicks" | "ctr" | "position";

function SnapshotChart({ history, selectedDate, onSelect }: {
  history: SeoSnapshot[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
}) {
  const [metric, setMetric] = useState<Metric>("impressions");
  const max = Math.max(1, ...history.map((row) => row[metric]));
  return (
    <section className={adminSagePanel}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#203F30]/20 p-5 sm:p-6">
        <div>
          <h2 className={`text-2xl ${adminSageTitle}`}>Search performance</h2>
          <p className="mt-1 text-xs text-[#4d6358]">Last 30 days of collected snapshots · each bar is a rolling 28-day report</p>
        </div>
        <div className="flex rounded-full border border-[#203F30]/30 p-1" aria-label="Chart metric">
          {(["impressions", "clicks"] as Metric[]).map((key) => (
            <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${metric === key ? "bg-[#203F30] text-white" : "text-[#203F30]"}`}>
              {key}
            </button>
          ))}
        </div>
      </div>
      <div className="p-5 sm:p-6">
        <div className="overflow-x-auto pb-2">
          <div className="flex h-[220px] items-end gap-2" style={{ minWidth: Math.max(220, history.length * 49) }}>
            {history.map((row) => (
              <button key={row.date} type="button" onClick={() => onSelect(row.date)}
                aria-label={`${formatDate(row.date)}: ${number.format(row[metric])} ${metric}. View snapshot`}
                aria-pressed={selectedDate === row.date}
                title={`${formatDate(row.date)} · ${number.format(row[metric])} ${metric}`}
                className="group flex h-full min-w-0 max-w-24 flex-1 flex-col items-center justify-end gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-[#0B5A3D]">
                <span className="text-[11px] font-semibold tabular-nums text-[#203F30]">{number.format(row[metric])}</span>
                <span className={`w-full max-w-14 rounded-t-md transition-colors ${selectedDate === row.date ? "bg-[#0B5A3D]" : "bg-[#91b59d] group-hover:bg-[#0B5A3D]"}`}
                  style={{ height: `${Math.max(row[metric] > 0 ? 2 : 0, row[metric] / max * 160)}px` }} />
                <span className="whitespace-nowrap border-t border-[#203F30]/20 pt-2 text-[10px] text-[#4d6358]">{shortDate.format(new Date(row.date + "T00:00:00Z"))}</span>
              </button>
            ))}
          </div>
        </div>
        {history.length < 2 && <p className="mt-3 rounded-lg bg-[#DCE8DF]/60 p-3 text-xs text-[#4d6358]">One report collected so far. The chart will grow after n8n saves more daily snapshots.</p>}
      </div>
    </section>
  );
}

function TopQueries({ rows }: { rows: SeoKeyword[] }) {
  const [metric, setMetric] = useState<Metric>("impressions");
  const top = [...rows].sort((a, b) => b[metric] - a[metric] || b.impressions - a.impressions).slice(0, 7);
  const max = Math.max(1, ...top.map((row) => row[metric]));
  return (
    <section className={adminSagePanel}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#203F30]/20 p-5 sm:p-6">
        <div>
          <h2 className={`text-2xl ${adminSageTitle}`}>Top search queries</h2>
          <p className="mt-1 text-xs text-[#4d6358]">For the selected snapshot</p>
        </div>
        <label className="flex items-center gap-2 text-xs text-[#4d6358]">
          <span className="sr-only">Rank queries by</span>
          <select value={metric} onChange={(e) => setMetric(e.target.value as Metric)} className={field}>
            <option value="impressions">Impressions</option>
            <option value="clicks">Clicks</option>
          </select>
        </label>
      </div>
      <div className="space-y-4 p-5 sm:p-6">
        {top.map((row) => (
          <div key={row.keyword}>
            <div className="mb-1.5 flex items-start justify-between gap-2 text-sm">
              <span className="min-w-0 break-words font-medium text-[#203F30]">{row.keyword}</span>
              <span className="shrink-0 tabular-nums text-[#4d6358]">{number.format(row[metric])}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-[#DCE8DF]" aria-hidden>
              <div className="h-full rounded-full bg-[#0B5A3D]" style={{ width: `${row[metric] / max * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function RankingBreakdown({ rows }: { rows: SeoKeyword[] }) {
  const bands = [
    { label: "Positions 1–3", count: rows.filter((r) => r.position !== null && r.position <= 3).length, color: "#0B5A3D" },
    { label: "Above 3 to 10", count: rows.filter((r) => r.position !== null && r.position > 3 && r.position <= 10).length, color: "#669675" },
    { label: "Above 10 to 20", count: rows.filter((r) => r.position !== null && r.position > 10 && r.position <= 20).length, color: "#C9A227" },
    { label: "Above 20", count: rows.filter((r) => r.position !== null && r.position > 20).length, color: "#a0a9a3" },
    { label: "Not available", count: rows.filter((r) => r.position === null).length, color: "#d8d9d4" },
  ];
  return (
    <section className={adminSagePanel}>
      <div className="border-b border-[#203F30]/20 p-5 sm:p-6">
        <h2 className={`text-2xl ${adminSageTitle}`}>Ranking distribution</h2>
        <p className="mt-1 text-xs text-[#4d6358]">Keywords grouped by average Google position</p>
      </div>
      <div className="p-5 sm:p-6">
        <div className="mb-6 flex h-5 overflow-hidden rounded-full bg-[#DCE8DF]" aria-hidden>
          {bands.map((band) => <div key={band.label} style={{ width: `${band.count / Math.max(rows.length, 1) * 100}%`, backgroundColor: band.color }} />)}
        </div>
        <ul className="space-y-3">
          {bands.map((band) => (
            <li key={band.label} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex items-center gap-2 text-[#203F30]"><span className="h-3 w-3 rounded-full" style={{ backgroundColor: band.color }} aria-hidden />{band.label}</span>
              <span className="font-semibold tabular-nums text-[#203F30]">{number.format(band.count)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function KeywordTable({ rows }: { rows: SeoKeyword[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("impressions");
  const [opportunities, setOpportunities] = useState(false);
  const [page, setPage] = useState(0);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => row.keyword.toLowerCase().includes(q) &&
      (!opportunities || (row.impressions >= 10 && row.position !== null && row.position > 3 && row.position <= 20 && row.ctr < 0.03)))
      .sort((a, b) => sort === "position"
        ? (a.position ?? Infinity) - (b.position ?? Infinity) || b.impressions - a.impressions
        : b[sort] - a[sort] || b.impressions - a.impressions);
  }, [rows, query, sort, opportunities]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const results = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  return (
    <section className={adminSagePanel}>
      <div className="space-y-4 border-b border-[#203F30]/20 p-5 sm:p-6">
        <div>
          <h2 className={`text-2xl ${adminSageTitle}`}>Keyword explorer</h2>
          <p className="mt-1 text-xs text-[#4d6358]">Search, sort and identify queries worth improving.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className={`flex min-w-[180px] flex-1 items-center gap-2 ${field}`}>
            <Search className="h-4 w-4 shrink-0" aria-hidden />
            <input className="w-full min-w-0 bg-transparent outline-none" aria-label="Search keywords" placeholder="Search keywords…" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} />
          </label>
          <label className="flex items-center gap-2 text-xs text-[#4d6358]">
            Sort by
            <select className={field} value={sort} onChange={(e) => { setSort(e.target.value as Sort); setPage(0); }}>
              <option value="impressions">Impressions</option>
              <option value="clicks">Clicks</option>
              <option value="ctr">CTR</option>
              <option value="position">Best position</option>
            </select>
          </label>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#203F30]/30 px-3 text-xs font-semibold text-[#203F30]">
            <input type="checkbox" className="accent-[#0B5A3D]" checked={opportunities} onChange={(e) => { setOpportunities(e.target.checked); setPage(0); }} />
            Opportunities only
          </label>
        </div>
        {opportunities && <p className="text-xs leading-relaxed text-[#4d6358]">Suggested candidates: at least 10 impressions, average position above 3 through 20, and CTR below 3%. This is a heuristic, not a ranking prediction.</p>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-[#DCE8DF] text-xs text-[#4d6358]">
            <tr>{["Keyword", "Clicks", "Impressions", "CTR", "Avg. position"].map((name) => <th key={name} scope="col" className="px-4 py-3 font-semibold first:pl-5">{name}</th>)}</tr>
          </thead>
          <tbody>
            {results.map((row) => (
              <tr key={row.keyword} className="border-t border-[#203F30]/15 text-[#203F30] hover:bg-[#DCE8DF]/30">
                <th scope="row" className="max-w-[340px] break-words px-5 py-3 text-left font-medium">{row.keyword}</th>
                <td className="px-4 py-3 tabular-nums">{number.format(row.clicks)}</td>
                <td className="px-4 py-3 tabular-nums">{number.format(row.impressions)}</td>
                <td className="px-4 py-3 tabular-nums">{row.impressions > 0 ? percent(row.ctr) : "—"}</td>
                <td className="px-4 py-3 tabular-nums">{position(row.position)}</td>
              </tr>
            ))}
            {!results.length && <tr><td colSpan={5} className="px-5 py-10 text-center text-[#4d6358]">No keywords match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#203F30]/20 px-5 py-4 text-xs text-[#4d6358]">
        <span>{number.format(filtered.length)} matching queries · Page {current + 1} of {pages}</span>
        <div className="flex gap-2">
          <button type="button" className={button} disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
          <button type="button" className={button} disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      </div>
    </section>
  );
}

export function AdminMarketingDashboard() {
  const [data, setData] = useState<SeoReport | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const url = "/api/admin/marketing" + (selectedDate ? "?date=" + encodeURIComponent(selectedDate) : "");
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(url, { cache: "no-store", credentials: "same-origin", signal: controller.signal });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || "Could not load reports.");
        if (!controller.signal.aborted) setData(body as SeoReport);
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Could not load reports.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [selectedDate, refresh]);

  const summary = data?.history.find((row) => row.date === data.selectedDate);
  const kpis = summary ? [
    { label: "Search impressions", value: number.format(summary.impressions), icon: Eye, hint: "Visible in Google results" },
    { label: "Organic clicks", value: number.format(summary.clicks), icon: MousePointerClick, hint: "Visits from reported search queries" },
    { label: "Click-through rate", value: summary.impressions > 0 ? percent(summary.ctr) : "—", icon: Activity, hint: "Clicks / impressions" },
    { label: "Avg. position", value: position(summary.position), icon: ArrowUpRight, hint: "Impression-weighted, lower is better" },
    { label: "Tracked keywords", value: number.format(summary.keywords), icon: Search, hint: "Queries in this snapshot" },
  ] : [];

  function refreshLatest() {
    setSelectedDate("");
    setRefresh((value) => value + 1);
  }

  return (
    <div className="space-y-7">
      <header className="rounded-2xl border-2 border-[#203F30] bg-[#203F30] p-6 text-[#F8F7EF] shadow-[6px_6px_0_0_#C9A227] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="font-royal text-[0.65rem] uppercase tracking-[0.22em] text-[#e1c665]">Marketing analytics · visriva.com</p>
            <h1 className="mt-2 font-display text-4xl italic sm:text-5xl">Marketing Intelligence</h1>
            <p className="mt-3 max-w-xl text-sm text-[#DCE8DF]">Organic search, website analytics, local discovery and social reports collected by n8n.</p>
          </div>
          <button type="button" className={`${button} border-[#e1c665]`} disabled={loading} onClick={refreshLatest}>
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
            {loading ? "Loading…" : "Refresh latest"}
          </button>
        </div>
        {data?.latestDate && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE8DF]/30 pt-4">
            <p className="text-xs text-[#DCE8DF]">Latest saved snapshot: <strong className="text-[#F8F7EF]">{formatDate(data.latestDate)}</strong></p>
            <label className="flex items-center gap-2 text-xs text-[#DCE8DF]">
              Snapshot
              <select className={field} disabled={loading} value={selectedDate || data.selectedDate || ""} onChange={(e) => setSelectedDate(e.target.value)}>
                {data.history.slice().reverse().map((row) => <option value={row.date} key={row.date}>{formatDate(row.date)}</option>)}
              </select>
            </label>
          </div>
        )}
      </header>

      <AdminMarketingChannels />

      <div><p className={adminSageKicker}>Google Search Console</p><h2 className={`mt-1 text-3xl ${adminSageTitle}`}>Organic search</h2></div>
      {loading && <p role="status" className="rounded-xl border border-[#203F30]/20 bg-[#F8F7EF] p-4 text-sm text-[#4d6358]">Loading saved Search Console data…</p>}
      {error && <div role="alert" className="rounded-xl border border-[#C9A227] bg-[#F4F0DF] p-4 text-sm text-[#6d5710]"><p>{error}</p><button type="button" onClick={refreshLatest} className={`mt-3 ${button}`}>Retry latest</button></div>}
      {!loading && !error && data && !summary && <div className={`${adminSagePanel} p-6 text-sm text-[#4d6358]`}>No SEO snapshots available yet. Run your published n8n Search Console workflow, then refresh here.</div>}
      {summary && data && !error && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <section className={adminSageKpi} key={kpi.label}>
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 shrink-0 text-[#0B5A3D]" aria-hidden />
                    <p className={adminSageKicker}>{kpi.label}</p>
                  </div>
                  <p className="mt-3 font-display text-3xl tabular-nums text-[#203F30] sm:text-4xl">{kpi.value}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4d6358]">{kpi.hint}</p>
                </section>
              );
            })}
          </div>
          <p className="text-xs text-[#4d6358]">Report collected {formatDate(summary.date)}. Totals cover the saved keyword rows, not necessarily all site traffic; each snapshot represents the collector's rolling 28-day window.</p>
          <SnapshotChart history={data.history} selectedDate={data.selectedDate} onSelect={setSelectedDate} />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <TopQueries rows={data.rows} />
            <RankingBreakdown rows={data.rows} />
          </div>
          <KeywordTable key={data.selectedDate} rows={data.rows} />
        </>
      )}
    </div>
  );
}
