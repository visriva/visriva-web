"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ServiceRow } from "@/lib/service-row";
import type { PublishStatus } from "@/lib/services-types";

const statuses: PublishStatus[] = ["draft", "preview", "published", "archived"];

export function AdminServicesBrowser({ rows, embedded }: { rows: ServiceRow[]; embedded?: boolean }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<PublishStatus | "all">("all");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkPending, setBulkPending] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(rows.map((row) => row.category))).sort(),
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (status !== "all" && row.publish_status !== status) return false;
      if (category !== "all" && row.category !== category) return false;
      if (!q) return true;
      return (
        row.id.includes(q) ||
        row.name.toLowerCase().includes(q) ||
        row.summary.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q)
      );
    });
  }, [rows, query, status, category]);

  async function bulkPublish(next: PublishStatus) {
    const ids = Array.from(selected);
    if (!ids.length) return;
    setBulkPending(true);
    const response = await fetch("/api/admin/services/bulk-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, publish_status: next }),
    });
    setBulkPending(false);
    if (response.ok) setSelected(new Set());
    window.location.reload();
  }

  async function bulkDelete() {
    const ids = Array.from(selected);
    if (!ids.length) return;
    if (!confirm(`Permanently delete ${ids.length} service(s) from the catalogue and live site?`)) return;
    setBulkPending(true);
    const response = await fetch("/api/admin/services/bulk-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    setBulkPending(false);
    if (response.ok) setSelected(new Set());
    window.location.reload();
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        {!embedded ? (
          <div>
            <p className="font-royal text-[0.68rem] uppercase tracking-[0.28em] text-[#6d5710]">Catalogue</p>
            <h1 className="mt-2 font-display text-5xl italic text-[#203F30]">Services</h1>
          </div>
        ) : (
          <p className="text-sm text-[#4d6358]">{rows.length} services in the catalogue.</p>
        )}
        <Link
          href="/admin/services/new"
          className="rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4 py-2 text-[0.68rem] uppercase tracking-[0.18em] text-[#203F30] shadow-[3px_3px_0_0_#203F30] hover:translate-y-px"
        >
          New service
        </Link>
      </div>

      <div className="mt-8 grid gap-3 md:grid-cols-3">
        <input
          className="field"
          placeholder="Search name, id, category…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select className="field" value={status} onChange={(event) => setStatus(event.target.value as PublishStatus | "all")}>
          <option value="all">All statuses</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {selected.size ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border-2 border-[#203F30] bg-[#DCE8DF] px-4 py-3">
          <span className="text-xs font-semibold text-[#203F30]">{selected.size} selected</span>
          {(["published", "draft", "preview", "archived"] as PublishStatus[]).map((s) => (
            <button
              key={s}
              type="button"
              disabled={bulkPending}
              onClick={() => void bulkPublish(s)}
              className="min-h-10 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-3 text-[10px] font-bold uppercase tracking-wider text-[#203F30]"
            >
              {s}
            </button>
          ))}
          <button
            type="button"
            disabled={bulkPending}
            onClick={() => void bulkDelete()}
            className="min-h-10 rounded-full border-2 border-red-500/50 bg-red-950/10 px-3 text-[10px] font-bold uppercase tracking-wider text-red-300"
          >
            Delete forever
          </button>
          <button type="button" onClick={() => setSelected(new Set())} className="text-[10px] uppercase tracking-wider text-[#4d6358] underline">
            Clear
          </button>
        </div>
      ) : null}

      <div className="mt-8 overflow-x-auto rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[4px_4px_0_0_#203F30]">
        <table className="min-w-[960px] w-full text-left text-sm">
          <thead className="bg-[#DCE8DF] font-royal text-[0.6rem] uppercase tracking-[0.18em] text-[#6d5710]">
            <tr>
              <th className="px-3 py-3 font-normal">
                <input
                  type="checkbox"
                  aria-label="Select all services"
                  checked={filtered.length > 0 && filtered.every((r) => selected.has(r.id))}
                  onChange={(e) =>
                    setSelected(e.target.checked ? new Set(filtered.map((r) => r.id)) : new Set())
                  }
                />
              </th>
              {["Service", "Category", "Status", "Price", "Sort", ""].map((heading) => (
                <th key={heading} className="px-4 py-3 font-normal">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id} className="border-t border-[#203F30]/15 align-top">
                <td className="px-3 py-4">
                  <input
                    type="checkbox"
                    aria-label={`Select ${row.name}`}
                    checked={selected.has(row.id)}
                    onChange={(e) =>
                      setSelected((prev) => {
                        const next = new Set(prev);
                        if (e.target.checked) next.add(row.id);
                        else next.delete(row.id);
                        return next;
                      })
                    }
                  />
                </td>
                <td className="px-4 py-4 text-cream">
                  <div>{row.name}</div>
                  <div className="text-mist">{row.id}</div>
                  {row.coming_soon ? <span className="text-[0.62rem] uppercase text-gold">Coming soon</span> : null}
                </td>
                <td className="px-4 py-4 text-mist">{row.category}</td>
                <td className="px-4 py-4 uppercase tracking-wider text-gold">{row.publish_status}</td>
                <td className="px-4 py-4 text-gold-2">{row.price_label}</td>
                <td className="px-4 py-4 text-mist">{row.sort_order}</td>
                <td className="px-4 py-4">
                  <Link href={`/admin/services/${row.id}`} className="text-[0.68rem] uppercase tracking-[0.14em] text-champagne underline-offset-2 hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {!filtered.length ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-mist">
                  No services match.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
