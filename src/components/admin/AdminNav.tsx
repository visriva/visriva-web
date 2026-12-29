"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  FolderKanban,
  IndianRupee,
  LayoutDashboard,
  Activity,
  MessageSquareText,
  Package,
  QrCode,
  Users,
  Wrench,
  Images,
  Star,
  Share2,
  MapPinned,
  Sparkles,
  X,
} from "lucide-react";
import { adminNav } from "@/lib/admin-nav";
import { adminSageSidebar } from "@/lib/admin-editorial-ui";

const icons = {
  dashboard: LayoutDashboard,
  marketing: Activity,
  leads: MessageSquareText,
  website: FolderKanban,
  services: Wrench,
  pricing: IndianRupee,
  inventory: Package,
  bookings: CalendarDays,
  customers: Users,
  qr: QrCode,
  eventImages: Images,
  googleReviews: Star,
  aboutPage: Share2,
  scraper: MapPinned,
  homeIntro: Sparkles,
} as const;

function AdminNavLinks({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) {
  const pathname = usePathname();

  return (
    <nav className={compact ? "flex flex-col gap-0.5" : "mt-6 flex flex-col gap-0.5"} aria-label="Admin">
      {adminNav.map((item) => {
        const Icon = icons[item.icon];
        const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-[0.68rem] uppercase tracking-[0.12em] transition ${
              active
                ? "border-2 border-[#203F30] bg-[#DCE8DF] font-semibold text-[#203F30] shadow-[3px_3px_0_0_#203F30]"
                : "text-[#4d6358] hover:bg-[#DCE8DF]/70 hover:text-[#203F30]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0 text-[#0B5A3D]" aria-hidden />
            <span className="leading-tight">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function adminActiveNavLabel(pathname: string) {
  const match =
    adminNav.find((item) => pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))) ??
    adminNav[0];
  return match.label;
}

/** Desktop-only fixed sidebar — never shown on mobile (drawer handles &lt; lg). */
export function AdminSidebar() {
  return (
    <aside className={`${adminSageSidebar} lg:flex-col lg:px-3 lg:py-8`}>
      <p className="px-2 font-royal text-[0.62rem] uppercase tracking-[0.28em] text-[#6d5710]">Visriva</p>
      <p className="mt-1 px-2 font-display text-2xl italic text-[#203F30]">Studio admin</p>
      <AdminNavLinks />
      <form action="/api/admin/logout" method="post" className="mt-8 px-2">
        <button
          type="submit"
          className="w-full rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4 py-2.5 text-[0.68rem] uppercase tracking-[0.18em] text-[#203F30] shadow-[3px_3px_0_0_#203F30] hover:translate-y-px hover:shadow-[2px_2px_0_0_#203F30]"
        >
          Sign out
        </button>
      </form>
    </aside>
  );
}

export function AdminNavDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!open || !mounted) return null;

  return createPortal(
    <>
      <button
        type="button"
        aria-label="Close admin menu"
        className="fixed inset-0 z-[10000] bg-black/50 backdrop-blur-md lg:hidden"
        onClick={onClose}
      />
      <aside
        className="fixed inset-y-0 right-0 z-[10020] flex w-[min(100%,320px)] flex-col border-l-2 border-[#203F30] bg-[#F8F7EF] shadow-[8px_0_0_0_#203F30] lg:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation"
      >
        <div className="flex items-center justify-between border-b-2 border-[#203F30] px-4 py-4">
          <div>
            <p className="font-royal text-[0.55rem] uppercase tracking-[0.22em] text-[#6d5710]">Visriva</p>
            <p className="font-display text-xl italic text-[#203F30]">Studio admin</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#203F30] text-[#203F30]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <AdminNavLinks onNavigate={onClose} compact />
        </div>
        <form action="/api/admin/logout" method="post" className="border-t-2 border-[#203F30] p-4">
          <button
            type="submit"
            className="min-h-11 w-full rounded-full border-2 border-[#203F30] bg-[#DCE8DF] px-4 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#203F30] shadow-[3px_3px_0_0_#203F30]"
          >
            Sign out
          </button>
        </form>
      </aside>
    </>,
    document.body,
  );
}