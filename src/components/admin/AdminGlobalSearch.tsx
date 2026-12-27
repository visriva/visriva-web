"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ADMIN_PLAYBOOK } from "@/lib/admin-playbook";
import { adminNav } from "@/lib/admin-nav";
import { adminModuleBlurbs, adminStudioExtras } from "@/lib/admin-module-meta";

const extraLinks = [
  { href: "/admin/website", label: "FAQ & globals", hint: "Footer, stats, social in Site globals" },
  { href: "/admin/event-images", label: "Gallery media", hint: "Event showcase uploads" },
];

export function AdminGlobalSearch({ compact }: { compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const nav = adminNav
      .map((item) => ({
        href: item.href,
        label: item.label,
        hint: adminModuleBlurbs[item.href] ?? "",
      }))
      .filter((item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q) || item.href.includes(q));

    const extras = [
      ...adminStudioExtras.map((e) => ({ href: e.href, label: e.label, hint: e.blurb, external: Boolean(e.external) })),
      ...extraLinks.map((e) => ({ href: e.href, label: e.label, hint: e.hint, external: false })),
    ].filter((item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q));

    const playbook = ADMIN_PLAYBOOK.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.includes(q)),
    ).map((t) => ({
      href: `${t.href}${t.hash ?? ""}`,
      label: `Guide: ${t.title}`,
      hint: t.summary,
      external: false,
    }));

    return [...playbook, ...nav, ...extras].slice(0, 10);
  }, [query]);

  return (
    <div className={`relative ${compact ? "w-full" : "min-w-[200px] flex-1 max-w-md"}`}>
      <label className="flex min-h-11 items-center gap-2 rounded-full border-2 border-[#203F30]/40 bg-[#F8F7EF] px-3 text-sm text-[#4d6358]">
        <Search className="h-4 w-4 shrink-0 text-[#6d5710]" aria-hidden />
        <input
          className="w-full bg-transparent text-[#203F30] outline-none placeholder:text-[#7a8f84]"
          placeholder="Search guides & modules…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        />
      </label>
      {open && query.trim() && results.length ? (
        <ul className="absolute left-0 right-0 top-[calc(100%+6px)] z-[10030] max-h-64 overflow-y-auto rounded-xl border-2 border-[#203F30] bg-[#F8F7EF] py-1 shadow-[6px_6px_0_0_#203F30]">
          {results.map((item) => (
            <li key={item.href + item.label}>
              <Link
                href={item.href}
                target={"external" in item && item.external ? "_blank" : undefined}
                rel={"external" in item && item.external ? "noreferrer" : undefined}
                className="block px-3 py-2 hover:bg-[#DCE8DF]"
                onClick={() => setOpen(false)}
              >
                <p className="text-sm font-medium text-[#203F30]">{item.label}</p>
                {item.hint ? <p className="text-[10px] text-[#4d6358]">{item.hint}</p> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}