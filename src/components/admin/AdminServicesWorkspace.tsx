"use client";

import { useState } from "react";
import type { ServiceRow } from "@/lib/service-row";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { AdminRateCardLayout } from "@/components/admin/AdminRateCardLayout";
import { AdminServicesBrowser } from "@/components/admin/AdminServicesBrowser";

type TabId = "catalog" | "ratecard";

const tabs: { id: TabId; label: string; hint: string }[] = [
  { id: "catalog", label: "Service catalog", hint: "Edit stations, media, pricing fields" },
  { id: "ratecard", label: "Rate card layout", hint: "Parent tabs and sub-options on /rate-card" },
];

export function AdminServicesWorkspace({
  rows,
  globals,
}: {
  rows: ServiceRow[];
  globals: SiteGlobals;
}) {
  const [tab, setTab] = useState<TabId>("catalog");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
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

      {tab === "catalog" ? <AdminServicesBrowser rows={rows} embedded /> : null}
      {tab === "ratecard" ? <AdminRateCardLayout globals={globals} serviceRows={rows} embedded /> : null}
    </div>
  );
}