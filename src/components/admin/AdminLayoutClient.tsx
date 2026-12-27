"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, Menu } from "lucide-react";
import { BOUNCY_PILL_SPRING } from "@/components/framer-ui/motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { acquireBodyScrollLock } from "@/lib/body-scroll-lock";
import { adminMobileTabs } from "@/lib/admin-nav";
import { adminSageMobileHeader } from "@/lib/admin-editorial-ui";
import { AdminGlobalSearch } from "@/components/admin/AdminGlobalSearch";
import { adminActiveNavLabel, AdminNavDrawer } from "@/components/admin/AdminNav";

/** Mobile sticky bar + horizontal tabs + slide-over nav; desktop uses sidebar only. */
export function AdminMainColumn({ live, children }: { live: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const activeLabel = adminActiveNavLabel(pathname);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    return acquireBodyScrollLock();
  }, [menuOpen]);

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <header className={adminSageMobileHeader}>
        <div className="flex h-14 items-center justify-between px-4">
          <div className="min-w-0 pr-3">
            <p className="truncate font-royal text-[0.55rem] uppercase tracking-[0.22em] text-[#6d5710]">Visriva Studio admin</p>
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-[#203F30]">{activeLabel}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/admin#admin-playbook"
              className="grid h-11 w-11 min-h-11 min-w-11 place-items-center rounded-full border-2 border-[#C9A227] bg-[#F4F0DF] text-[#6d5710] shadow-[2px_2px_0_0_#203F30]"
              aria-label="Open how-to guide"
            >
              <BookOpen className="h-4 w-4" aria-hidden />
            </Link>
            <span
              className={`inline-flex max-w-[9rem] items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-bold uppercase tracking-wider ${
                live ? "border-[#76A77D] bg-[#DCE8DF] text-[#0B5A3D]" : "border-[#C9A227] bg-[#F4F0DF] text-[#6d5710]"
              }`}
            >
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${live ? "bg-emerald-400" : "bg-gold"}`} aria-hidden />
              <span className="truncate">{live ? "Supabase live" : "DB offline"}</span>
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close admin menu" : "Open admin menu"}
              aria-expanded={menuOpen}
              className="grid h-11 w-11 min-h-11 min-w-11 place-items-center rounded-full border-2 border-[#203F30] bg-[#F8F7EF] text-[#203F30] shadow-[2px_2px_0_0_#203F30]"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="border-t-2 border-[#203F30]/15 px-4 py-2 lg:hidden">
          <AdminGlobalSearch compact />
        </div>
        <nav
          className="flex gap-2 overflow-x-auto whitespace-nowrap border-t-2 border-[#203F30]/15 px-4 py-2.5 scrollbar-none"
          aria-label="Admin modules"
        >
          {adminMobileTabs.map((tab) => {
            const active = pathname === tab.href || (tab.href !== "/admin" && pathname.startsWith(tab.href));
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`relative shrink-0 rounded-full px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] transition ${
                  active ? "text-[#203F30]" : "text-[#4d6358] hover:bg-[#DCE8DF]"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="admin-mobile-tab"
                    transition={BOUNCY_PILL_SPRING}
                    className="absolute inset-0 rounded-full border-2 border-[#203F30] bg-[#DCE8DF]"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      {children}

      <AdminNavDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}