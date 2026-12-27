"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { AdminListItemToolbar } from "@/components/admin/AdminListItemToolbar";
import type { ServiceRow } from "@/lib/service-row";
import { mergeRateCardLayout, type RateCardGroupConfig, type RateCardLayout } from "@/lib/rate-card-layout-types";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { moveListItem } from "@/lib/page-section-layout";
import { adminSagePanelFlat } from "@/lib/admin-editorial-ui";

const input = "field mt-1.5";

export function AdminRateCardLayout({
  globals,
  serviceRows,
  embedded,
}: {
  globals: SiteGlobals;
  serviceRows: ServiceRow[];
  embedded?: boolean;
}) {
  const [layout, setLayout] = useState<RateCardLayout>(() => mergeRateCardLayout(globals.rate_card_layout));
  const baseline = useRef(JSON.stringify(layout));
  const dirty = useMemo(() => JSON.stringify(layout) !== baseline.current, [layout]);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [openGroups, setOpenGroups] = useState<Set<number>>(() => new Set([0]));

  const serviceOptions = useMemo(
    () =>
      [...serviceRows].sort((a, b) => a.name.localeCompare(b.name)).map((r) => ({ id: r.id, name: r.name })),
    [serviceRows],
  );

  const usedElsewhere = (serviceId: string, groupIndex: number) =>
    layout.groups.some((g, i) => i !== groupIndex && g.service_ids.includes(serviceId));

  function toggleGroup(index: number) {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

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
    setOpenGroups((prev) => {
      const next = new Set<number>();
      prev.forEach((i) => {
        if (i < index) next.add(i);
        if (i > index) next.add(i - 1);
      });
      return next;
    });
  }

  function addGroup() {
    const nextIndex = layout.groups.length;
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
    setOpenGroups((prev) => new Set(prev).add(nextIndex));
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
    <section className={`${embedded ? "" : "mt-12"} ${adminSagePanelFlat} p-5 shadow-[6px_6px_0_0_#203F30] sm:p-7`}>
      {!embedded ? (
        <>
          <p className="section-kicker">Rate card · Groups & sub-options</p>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-[#4d6358]">
            Parent tabs on <strong className="text-[#203F30]">/rate-card</strong> and the stations listed under each.
            Expand a group to edit; collapse to scan the full list.
          </p>
        </>
      ) : (
        <p className="text-sm text-[#4d6358]">
          {layout.groups.length} parent group{layout.groups.length === 1 ? "" : "s"} on the public rate card. Expand one
          group at a time to keep the form readable.
        </p>
      )}

      <ul className="mt-6 space-y-3">
        {layout.groups.map((group, groupIndex) => {
          const open = openGroups.has(groupIndex);
          const stationCount = group.service_ids.length;
          return (
            <li
              key={`${group.id}-${groupIndex}`}
              className="overflow-hidden rounded-xl border-2 border-[#203F30] bg-[#DCE8DF]/35"
            >
              <div className="flex flex-wrap items-center gap-2 border-b border-[#203F30]/15 bg-[#F8F7EF] px-3 py-2.5 sm:px-4">
                <button
                  type="button"
                  onClick={() => toggleGroup(groupIndex)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  aria-expanded={open}
                >
                  {open ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#203F30]" aria-hidden />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#203F30]" aria-hidden />
                  )}
                  <span className="font-royal text-[10px] uppercase tracking-wider text-[#6d5710]">
                    Group {groupIndex + 1}
                  </span>
                  <span className="truncate font-medium text-[#203F30]">{group.label || "Untitled group"}</span>
                  <span className="shrink-0 rounded-full border-2 border-[#203F30]/30 bg-[#DCE8DF] px-2 py-0.5 text-[9px] uppercase tracking-wider text-[#4d6358]">
                    {stationCount} station{stationCount === 1 ? "" : "s"}
                  </span>
                </button>
                <AdminListItemToolbar
                  layout="row"
                  index={groupIndex}
                  total={layout.groups.length}
                  onMoveUp={() => moveGroup(groupIndex, "up")}
                  onMoveDown={() => moveGroup(groupIndex, "down")}
                  onRemove={() => removeGroup(groupIndex)}
                />
              </div>

              {open ? (
                <div className="space-y-5 p-4 sm:p-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4d6358]">
                      Group title (parent tab)
                      <input
                        className={input}
                        value={group.label}
                        onChange={(e) => patchGroup(groupIndex, { label: e.target.value })}
                      />
                    </label>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4d6358]">
                      Internal id
                      <input
                        className={`${input} font-mono text-xs`}
                        value={group.id}
                        onChange={(e) => patchGroup(groupIndex, { id: e.target.value })}
                      />
                    </label>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4d6358] md:col-span-2">
                      Short description
                      <textarea
                        className={`${input} min-h-20`}
                        value={group.description}
                        onChange={(e) => patchGroup(groupIndex, { description: e.target.value })}
                      />
                    </label>
                  </div>

                  <div>
                    <p className="font-royal text-[10px] uppercase tracking-wider text-[#6d5710]">
                      Sub-options (stations in this group)
                    </p>
                    {group.service_ids.length ? (
                      <ul className="mt-2 space-y-2">
                        {group.service_ids.map((sid, serviceIndex) => {
                          const meta = serviceOptions.find((o) => o.id === sid);
                          return (
                            <li
                              key={sid}
                              className="flex flex-wrap items-center gap-2 rounded-lg border-2 border-[#203F30]/20 bg-[#F8F7EF] px-3 py-2"
                            >
                              <AdminListItemToolbar
                                layout="row"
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
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-[#203F30]">{meta?.name ?? sid}</p>
                                <p className="font-mono text-[10px] text-[#4d6358]">{sid}</p>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-[#4d6358]">No stations yet — pick one below.</p>
                    )}
                    <label className="mt-3 block max-w-md">
                      <span className="sr-only">Add station to group</span>
                      <select
                        className="field"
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
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="mt-4 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#203F30] shadow-[3px_3px_0_0_#203F30] hover:translate-y-px"
        onClick={addGroup}
      >
        + Add parent group
      </button>

      <div className="mt-8 flex flex-wrap items-center gap-4 border-t-2 border-[#203F30]/15 pt-6">
        <button
          type="button"
          disabled={pending || !dirty}
          onClick={() => void save()}
          className="liquid-button rounded-full px-6 py-3 text-[10px] font-bold uppercase tracking-[.14em] disabled:opacity-40"
        >
          {pending ? "Saving…" : "Save rate card layout"}
        </button>
        {notice ? <p className="text-sm text-[#0B5A3D]">{notice}</p> : null}
        {error ? <p className="text-sm text-[#b42318]">{error}</p> : null}
      </div>
    </section>
  );
}