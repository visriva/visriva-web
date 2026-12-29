"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  FolderKanban,
  IndianRupee,
  LayoutDashboard,
  Activity,
  MessageSquareText,
  Package,
  Palette,
  Pencil,
  QrCode,
  Users,
  Wrench,
  Images,
  Star,
  Share2,
  MapPinned,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { adminNav, type AdminNavItem } from "@/lib/admin-nav";
import { adminModuleBlurbs, adminStudioExtras } from "@/lib/admin-module-meta";
import { adminSagePanelFlat, adminSageKpiHighlight } from "@/lib/admin-editorial-ui";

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

function ModuleCard({ item, pathname }: { item: AdminNavItem; pathname: string }) {
  const Icon = icons[item.icon];
  const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
  const blurb = adminModuleBlurbs[item.href] ?? "Open module";

  return (
    <Link
      href={item.href}
      className={`group relative overflow-hidden p-4 transition duration-200 sm:p-5 ${
        active
          ? `${adminSageKpiHighlight} ring-2 ring-[#C9A227]/40`
          : `${adminSagePanelFlat} shadow-[4px_4px_0_0_#203F30] hover:translate-y-px hover:shadow-[3px_3px_0_0_#203F30]`
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#203F30] bg-[#DCE8DF] text-[#0B5A3D]">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-royal text-[9px] uppercase tracking-[0.2em] text-[#6d5710]">Module</p>
          <p className="mt-0.5 text-sm font-semibold text-[#203F30] group-hover:text-[#0B5A3D]">{item.label}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#4d6358]">{blurb}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8a6f14] opacity-0 transition group-hover:opacity-100" aria-hidden />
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
        <p className="font-royal text-[0.6rem] uppercase tracking-[0.2em] text-[#6d5710]">Full studio stack</p>
        <h2 className="mt-1 font-display text-3xl italic text-[#203F30]">Command modules</h2>
        <p className="mt-2 max-w-2xl text-sm text-[#4d6358]">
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
            ? `${adminSageKpiHighlight} group flex items-start gap-3 p-5 transition hover:translate-y-px`
            : `${adminSagePanelFlat} group flex items-start gap-3 p-5 shadow-[4px_4px_0_0_#203F30] transition hover:translate-y-px`;

          return (
            <Link
              key={extra.href}
              href={extra.href}
              target={extra.external ? "_blank" : undefined}
              rel={extra.external ? "noopener noreferrer" : undefined}
              className={className}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#203F30] bg-[#DCE8DF] text-[#0B5A3D]">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#203F30] group-hover:text-[#0B5A3D]">{extra.label}</p>
                <p className="mt-1 text-xs text-[#4d6358]">{extra.blurb}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}