"use client";

import { Activity, Gauge, MousePointerClick, Radio } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { adminSageKpi, adminSagePanel, adminSageKicker } from "@/lib/admin-editorial-ui";

type OpsPayload = {
  dbLatencyMs: number | null;
  hosting: string;
  analytics: { id: string; name: string; connected: boolean }[];
  timestamp: string;
};

type LiveProbe = {
  healthMs: number | null;
  homeMs: number | null;
  ttfbMs: number | null;
  domMs: number | null;
};

function tone(ms: number | null, good: number, warn: number) {
  if (ms === null) return "text-[#4d6358]";
  if (ms <= good) return "text-[#0B5A3D]";
  if (ms <= warn) return "text-[#6d5710]";
  return "text-[#b42318]";
}

async function probeUrl(url: string) {
  const t0 = performance.now();
  const res = await fetch(url, { cache: "no-store", credentials: "same-origin" });
  const ms = Math.round(performance.now() - t0);
  if (!res.ok) return { ms: null as number | null };
  return { ms };
}

function readNavigationTiming(): Pick<LiveProbe, "ttfbMs" | "domMs"> {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (!nav) return { ttfbMs: null, domMs: null };
  return {
    ttfbMs: Math.round(nav.responseStart - nav.requestStart),
    domMs: Math.round(nav.domContentLoadedEventEnd - nav.startTime),
  };
}

export function AdminOpsMetrics() {
  const [ops, setOps] = useState<OpsPayload | null>(null);
  const [probe, setProbe] = useState<LiveProbe>({ healthMs: null, homeMs: null, ttfbMs: null, domMs: null });
  const [refreshing, setRefreshing] = useState(false);

  const runProbes = useCallback(async () => {
    setRefreshing(true);
    const nav = readNavigationTiming();
    const [health, opsRes] = await Promise.all([
      probeUrl("/api/health"),
      fetch("/api/admin/ops-metrics", { cache: "no-store" }),
    ]);
    let payload: OpsPayload | null = null;
    if (opsRes.ok) payload = (await opsRes.json()) as OpsPayload;
    setOps(payload);
    setProbe({
      healthMs: health.ms,
      homeMs: null,
      ttfbMs: nav.ttfbMs,
      domMs: nav.domMs,
    });
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const schedule = () => void runProbes();
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let idleId: number | null = null;

    if (typeof requestIdleCallback === "function") {
      idleId = requestIdleCallback(schedule, { timeout: 2500 });
    } else {
      timeoutId = setTimeout(schedule, 400);
    }

    return () => {
      if (idleId !== null && typeof cancelIdleCallback === "function") cancelIdleCallback(idleId);
      if (timeoutId !== null) clearTimeout(timeoutId);
    };
  }, [runProbes]);

  const analyticsOn = ops?.analytics.some((a) => a.connected) ?? false;

  const metrics = [
    { label: "API health", value: probe.healthMs, icon: Radio, hint: "Worker /api/health" },
    { label: "Supabase", value: ops?.dbLatencyMs ?? null, icon: Gauge, hint: "Leads count query (server)" },
    { label: "DOM ready", value: probe.domMs, icon: Activity, hint: "This admin navigation" },
    { label: "This page TTFB", value: probe.ttfbMs, icon: Gauge, hint: "Admin navigation" },
  ];

  return (
    <section className={adminSagePanel}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#203F30]/15 px-4 py-4 sm:px-6">
        <div>
          <p className={adminSageKicker}>Live operations</p>
          <h2 className="font-display text-2xl italic text-[#203F30]">Site performance & analytics</h2>
          <p className="mt-1 max-w-xl text-xs text-[#4d6358]">
            Latency from this browser. Clicks and pageviews need Umami or PostHog — wire env keys, then check their dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void runProbes()}
          disabled={refreshing}
          className="min-h-11 rounded-full border-2 border-[#203F30] bg-[#DCE8DF] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#203F30] shadow-[3px_3px_0_0_#203F30] hover:translate-y-px disabled:opacity-60"
        >
          {refreshing ? "Measuring…" : "Refresh"}
        </button>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className={adminSageKpi}>
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-[#0B5A3D]" aria-hidden />
                <p className={adminSageKicker}>{m.label}</p>
              </div>
              <p className={`mt-2 font-display text-4xl ${tone(m.value, 280, 700)}`}>
                {m.value === null ? "—" : `${m.value}`}
                <span className="ml-1 font-sans text-sm font-normal text-[#4d6358]">ms</span>
              </p>
              <p className="mt-2 text-[10px] text-[#4d6358]">{m.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 border-t-2 border-[#203F30]/15 px-4 py-4 sm:grid-cols-2 sm:px-6 sm:py-5">
        <div className="rounded-xl border-2 border-[#203F30]/20 bg-[#DCE8DF]/40 px-4 py-3">
          <div className="flex items-center gap-2">
            <MousePointerClick className="h-4 w-4 text-[#0B5A3D]" aria-hidden />
            <p className="text-sm font-semibold text-[#203F30]">Tracked clicks (site)</p>
          </div>
          <ul className="mt-2 space-y-1 text-xs text-[#4d6358]">
            <li>
              <code className="text-[#203F30]">whatsapp_click</code> — WhatsApp links
            </li>
            <li>
              <code className="text-[#203F30]">cta_click</code> — Quote / plan / reserve
            </li>
          </ul>
          <p className="mt-2 text-[10px] text-[#4d6358]">
            {analyticsOn
              ? "Analytics script active — events flow to Umami/PostHog."
              : "Add NEXT_PUBLIC_UMAMI_* or NEXT_PUBLIC_POSTHOG_KEY on Worker for click dashboards."}
          </p>
        </div>
        <div className="rounded-xl border-2 border-[#203F30]/20 bg-[#DCE8DF]/40 px-4 py-3">
          <p className="text-sm font-semibold text-[#203F30]">Hosting</p>
          <p className="mt-1 text-xs text-[#4d6358]">{ops?.hosting ?? "cloudflare-workers"} · edge SSR</p>
          {probe.domMs !== null ? (
            <p className="mt-2 text-xs text-[#4d6358]">
              DOM ready: <strong className="text-[#203F30]">{probe.domMs} ms</strong>
            </p>
          ) : null}
          {ops?.timestamp ? (
            <p className="mt-1 font-mono text-[10px] text-[#4d6358]/90">Checked {ops.timestamp}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}