"use client";

import { useMemo, useState } from "react";
import type { ServiceRow } from "@/lib/service-row";
import { AdminRateCardLayout } from "@/components/admin/AdminRateCardLayout";
import { AdminServicesBrowser } from "@/components/admin/AdminServicesBrowser";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { ArrowUpDown } from "lucide-react";

type TabId = "catalog" | "ratecard";

const tabs: { id: TabId; label: string; hint: string }[] = [
  { id: "catalog", label: "Service catalog", hint: "Edit stations, media, pricing fields" },
  { id: "ratecard", label: "Rate card layout", hint: "Parent tabs and sub-options on /rate-card" },
];

const statuses: string[] = ["draft", "preview", "published", "archived"];

export function AdminServicesWorkspace({
  rows,
  globals,
}: {
  rows: ServiceRow[];
  globals: SiteGlobals;
}) {
  const [tab, setTab] = useState<TabId>("catalog");
  const [query, setQuery] = useState("");
  const [publishStatus, setPublishStatus] = useState<string | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (publishStatus !== "all" && row.publish_status !== publishStatus) return false;
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q)
      );
    });
  }, [rows, query, publishStatus]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <input
          type="search"
          className="field w-64 text-sm"
          placeholder="Search services…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="field"
          value={publishStatus}
          onChange={(e) => setPublishStatus(e.target.value as string | "all")}
        >
          <option value="all">All statuses</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
        <div>
          <p className="font-royal text-[0.68rem] uppercase tracking-[0.28em] text-[#6d5710]">Studio catalogue</p>
          <h1 className="mt-2 font-display text-5xl italic text-[#203F30]">Services</h1>
          <p className="mt-2 max-w-xl text-sm text-[#4d6358]">{tabs.find((t) => t.id === tab)?.hint}</p>
        </div>
      </div>

      <div
        className="flex flex-wrap gap-2 rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-2 shadow-[4px_4px_0_0_#203F30]"
        role="tablist"
        aria-label="Services sections"
      >
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-4 py-2.5 text-left text-[10px] font-bold uppercase tracking-[0.12em] transition ${
                active
                  ? "border-2 border-[#203F30] bg-[#DCE8DF] text-[#203F30] shadow-[2px_2px_0_0_#203F30]"
                  : "border-2 border-transparent text-[#4d6358] hover:bg-[#DCE8DF]/60 hover:text-[#203F30]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "catalog" ? <AdminServicesBrowser rows={filtered} embedded /> : null}
      {tab === "ratecard" ? <AdminRateCardLayout globals={globals} serviceRows={filtered} embedded /> : null}
    </div>
  );
}