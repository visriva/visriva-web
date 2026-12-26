"use client";

import { useMemo, useRef, useState } from "react";
import { AdminListItemToolbar } from "@/components/admin/AdminListItemToolbar";
import type { ServiceRow } from "@/lib/service-row";
import { mergeRateCardLayout, type RateCardGroupConfig, type RateCardLayout } from "@/lib/rate-card-layout-types";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { moveListItem } from "@/lib/page-section-layout";

const input = "field mt-2";

export function AdminRateCardLayout({
  globals,
  serviceRows,
}: {
  globals: SiteGlobals;
  serviceRows: ServiceRow[];
}) {
  const [layout, setLayout] = useState<RateCardLayout>(() => mergeRateCardLayout(globals.rate_card_layout));
  const baseline = useRef(JSON.stringify(layout));
  const dirty = useMemo(() => JSON.stringify(layout) !== baseline.current, [layout]);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const serviceOptions = useMemo(
    () =>
      [...serviceRows].sort((a, b) => a.name.localeCompare(b.name)).map((r) => ({ id: r.id, name: r.name })),
    [serviceRows],
  );

  const usedElsewhere = (serviceId: string, groupIndex: number) =>
    layout.groups.some((g, i) => i !== groupIndex && g.service_ids.includes(serviceId));

  function patchGroup(index: number, patch: Partial<RateCardGroupConfig>) {
    setLayout((prev) => {
      const groups = [...prev.groups];
      groups[index] = { ...groups[index], ...patch };
      return { ...prev, groups };
    });
  }

  function moveGroup(index: number, direction: "up" | "down") {
    setLayout((prev) => ({ ...prev, groups: moveListItem(prev.groups, index, direction) }));
  }

  function removeGroup(index: number) {
    setLayout((prev) => ({ ...prev, groups: prev.groups.filter((_, i) => i !== index) }));
  }

  function addGroup() {
    setLayout((prev) => ({
      ...prev,
      groups: [
        ...prev.groups,
        {
          id: `group-${Date.now()}`,
          label: "New group",
          description: "",
          service_ids: [],
        },
      ],
    }));
  }

  function addServiceToGroup(groupIndex: number, serviceId: string) {
    if (!serviceId) return;
    setLayout((prev) => {
      const groups = [...prev.groups];
      const g = groups[groupIndex];
      if (g.service_ids.includes(serviceId)) return prev;
      groups[groupIndex] = { ...g, service_ids: [...g.service_ids, serviceId] };
      return { ...prev, groups };
    });
  }

  async function save() {
    setPending(true);
    setError("");
    setNotice("");
    const nextGlobals: SiteGlobals = {
      ...globals,
      rate_card_layout: mergeRateCardLayout(layout),
    };
    const response = await fetch("/api/admin/site-globals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ globals: nextGlobals }),
    });
    const body = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "Could not save rate card groups.");
      return;
    }
    if (body.globals?.rate_card_layout) {
      const saved = mergeRateCardLayout(body.globals.rate_card_layout);
      setLayout(saved);
      baseline.current = JSON.stringify(saved);
    }
    setNotice("Rate card groups saved. Public /rate-card updated.");
  }

  return (
    <section className="mt-12 rounded-2xl border border-gold/20 bg-[#0D2117] p-5 sm:p-7">
      <p className="section-kicker">Rate card · Groups & sub-options</p>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-mist">
        Organise how stations appear on <strong className="text-champagne">/rate-card</strong>: parent tabs (e.g. Photo booth)
        with sub-options (iPad, DSLR, …). Reorder groups and stations; add new groups or assign services from the catalog.
      </p>

      <ul className="mt-8 space-y-6">
        {layout.groups.map((group, groupIndex) => (
          <li key={`${group.id}-${groupIndex}`} className="rounded-xl border border-gold/15 bg-black/20 p-4">
            <div className="flex flex-wrap items-start gap-3">
              <AdminListItemToolbar
                index={groupIndex}
                total={layout.groups.length}
                onMoveUp={() => moveGroup(groupIndex, "up")}
                onMoveDown={() => moveGroup(groupIndex, "down")}
                onRemove={() => removeGroup(groupIndex)}
              />
              <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-2">
                <label className="text-sm text-mist">
                  Group title (parent tab)
                  <input
                    className={input}
                    value={group.label}
                    onChange={(e) => patchGroup(groupIndex, { label: e.target.value })}
                  />
                </label>
                <label className="text-sm text-mist">
                  Internal id
                  <input
                    className={`${input} font-mono text-xs`}
                    value={group.id}
                    onChange={(e) => patchGroup(groupIndex, { id: e.target.value })}
                  />
                </label>
                <label className="text-sm text-mist md:col-span-2">
                  Short description (shown on rate card)
                  <textarea
                    className={`${input} min-h-16`}
                    value={group.description}
                    onChange={(e) => patchGroup(groupIndex, { description: e.target.value })}
                  />
                </label>
              </div>
            </div>

            <div className="mt-5">
              <p className="font-royal text-[10px] uppercase tracking-wider text-gold">Sub-options (stations in this group)</p>
              <ul className="mt-2 space-y-2">
                {group.service_ids.map((sid, serviceIndex) => {
                  const meta = serviceOptions.find((o) => o.id === sid);
                  return (
                    <li key={sid} className="flex items-center gap-2 rounded-lg border border-gold/10 px-3 py-2">
                      <AdminListItemToolbar
                        index={serviceIndex}
                        total={group.service_ids.length}
                        onMoveUp={() =>
                          patchGroup(groupIndex, {
                            service_ids: moveListItem(group.service_ids, serviceIndex, "up"),
                          })
                        }
                        onMoveDown={() =>
                          patchGroup(groupIndex, {
                            service_ids: moveListItem(group.service_ids, serviceIndex, "down"),
                          })
                        }
                        onRemove={() =>
                          patchGroup(groupIndex, {
                            service_ids: group.service_ids.filter((_, i) => i !== serviceIndex),
                          })
                        }
                      />
                      <span className="min-w-0 flex-1 text-sm text-champagne">
                        {meta?.name ?? sid}
                        <span className="ml-2 font-mono text-[10px] text-mist">{sid}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <label className="mt-3 flex flex-wrap items-end gap-2 text-sm text-mist">
                <span className="sr-only">Add station to group</span>
                <select
                  className="field max-w-md"
                  defaultValue=""
                  onChange={(e) => {
                    const id = e.target.value;
                    if (id) addServiceToGroup(groupIndex, id);
                    e.currentTarget.value = "";
                  }}
                >
                  <option value="">+ Add station to this group…</option>
                  {serviceOptions.map((opt) => (
                    <option key={opt.id} value={opt.id} disabled={usedElsewhere(opt.id, groupIndex)}>
                      {opt.name} ({opt.id})
                      {usedElsewhere(opt.id, groupIndex) ? " — in another group" : ""}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </li>
        ))}
      </ul>

      <button type="button" className="mt-4 text-xs text-gold-2 underline" onClick={addGroup}>
        + Add parent group
      </button>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={pending || !dirty}
          onClick={() => void save()}
          className="rounded-full border border-gold/40 bg-gold/10 px-6 py-3 text-[10px] font-bold uppercase tracking-[.14em] text-gold disabled:opacity-40"
        >
          {pending ? "Saving…" : "Save rate card layout"}
        </button>
        {notice ? <p className="text-sm text-emerald-300/90">{notice}</p> : null}
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </div>
    </section>
  );
}