"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  FolderKanban,
  IndianRupee,
  LayoutDashboard,
  MessageSquareText,
  Package,
  Palette,
  Pencil,
  QrCode,
  Users,
  Wrench,
  Images,
  Star,
  ArrowUpRight,
} from "lucide-react";
import { adminNav, type AdminNavItem } from "@/lib/admin-nav";
import { adminModuleBlurbs, adminStudioExtras } from "@/lib/admin-module-meta";

const icons = {
  dashboard: LayoutDashboard,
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
} as const;

function ModuleCard({ item, pathname }: { item: AdminNavItem; pathname: string }) {
  const Icon = icons[item.icon];
  const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
  const blurb = adminModuleBlurbs[item.href] ?? "Open module";

  return (
    <Link
      href={item.href}
      className={`group relative overflow-hidden rounded-2xl border p-4 transition duration-200 sm:p-5 ${
        active
          ? "border-gold/55 bg-[linear-gradient(145deg,#2a2410_0%,#0D2117_45%)] shadow-[0_0_40px_-12px_rgba(201,162,39,0.35)]"
          : "border-gold/22 bg-[#0D2117]/85 hover:border-gold/40 hover:bg-[#102820]/90"
      }`}
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gold/10 blur-2xl" aria-hidden />
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/35 bg-gold/10 text-gold">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-royal text-[9px] uppercase tracking-[0.2em] text-mist">Module</p>
          <p className="mt-0.5 text-sm font-semibold text-cream group-hover:text-champagne">{item.label}</p>
          <p className="mt-1 text-xs leading-relaxed text-mist">{blurb}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-gold/70 opacity-0 transition group-hover:opacity-100" aria-hidden />
      </div>
    </Link>
  );
}

export function AdminModuleGrid() {
  const pathname = usePathname();
  const modules = adminNav.filter((item) => item.href !== "/admin");

  return (
    <section className="space-y-5">
      <div>
        <p className="font-royal text-[0.6rem] uppercase tracking-[0.2em] text-gold">Full studio stack</p>
        <h2 className="mt-1 font-display text-3xl italic text-cream">Command modules</h2>
        <p className="mt-2 max-w-2xl text-sm text-mist">
          Every admin area from the sidebar — pricing, inventory, bookings, reviews, and CMS in one grid.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((item) => (
          <ModuleCard key={item.href} item={item} pathname={pathname} />
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {adminStudioExtras.map((extra) => {
          const Icon = extra.highlight ? Palette : Pencil;
          const className = extra.highlight
            ? "group flex items-start gap-3 rounded-2xl border border-gold/50 bg-[linear-gradient(135deg,#C9A22722,#0D2117)] p-5 transition hover:border-gold/70"
            : "group flex items-start gap-3 rounded-2xl border border-gold/25 bg-[#0D2117]/80 p-5 transition hover:border-gold/45";

          return (
            <Link
              key={extra.href}
              href={extra.href}
              target={extra.external ? "_blank" : undefined}
              rel={extra.external ? "noopener noreferrer" : undefined}
              className={className}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/40 bg-gold/15 text-gold">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-cream group-hover:text-gold-2">{extra.label}</p>
                <p className="mt-1 text-xs text-mist">{extra.blurb}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}