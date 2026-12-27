"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, Search } from "lucide-react";
import { ADMIN_PLAYBOOK } from "@/lib/admin-playbook";
import { adminSageKpiHighlight, adminSagePanel } from "@/lib/admin-editorial-ui";

export function AdminPlaybookHub() {
  const [query, setQuery] = useState("");

  const tasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ADMIN_PLAYBOOK;
    return ADMIN_PLAYBOOK.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.includes(q)),
    );
  }, [query]);

  return (
    <section id="admin-playbook" className={adminSagePanel}>
      <div className="border-b-2 border-[#203F30]/15 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 font-royal text-[0.62rem] uppercase tracking-[0.28em] text-[#6d5710]">
              <BookOpen className="h-4 w-4" aria-hidden />
              Start here
            </p>
            <h2 className="mt-1 font-display text-3xl italic text-[#203F30]">What do you want to update?</h2>
            <p className="mt-2 max-w-2xl text-sm text-[#4d6358]">
              Plain steps for non-technical editors — founder on About, moving sections, leads, services, footer. Pick a card
              to jump straight there.
            </p>
          </div>
          <label className="flex min-h-11 w-full max-w-sm items-center gap-2 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4">
            <Search className="h-4 w-4 text-[#6d5710]" aria-hidden />
            <input
              className="w-full bg-transparent text-sm text-[#203F30] outline-none placeholder:text-[#7a8f84]"
              placeholder="Search tasks… e.g. founder, section"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </div>

      <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        {tasks.map((task) => (
          <li key={task.id}>
            <Link
              href={`${task.href}${task.hash ?? ""}`}
              className={`group block h-full p-4 transition hover:translate-y-px ${adminSageKpiHighlight}`}
            >
              <p className="text-sm font-semibold text-[#203F30] group-hover:text-[#0B5A3D]">{task.title}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#4d6358]">{task.summary}</p>
              <ol className="mt-3 list-decimal space-y-1 pl-4 text-[11px] leading-snug text-[#4d6358]">
                {task.steps.slice(0, 3).map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              {task.steps.length > 3 ? (
                <p className="mt-2 text-[10px] text-[#6d5710]">+ {task.steps.length - 3} more steps on site</p>
              ) : null}
              <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#0B5A3D]">
                Go now
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!tasks.length ? <p className="px-6 pb-6 text-sm text-[#4d6358]">No tasks match — try “founder” or “section”.</p> : null}
    </section>
  );
}