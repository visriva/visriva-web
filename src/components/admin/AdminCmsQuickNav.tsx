"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { ADMIN_CMS_JUMPS } from "@/lib/admin-playbook";
import { adminSageKpiHighlight } from "@/lib/admin-editorial-ui";

export function AdminCmsQuickNav() {
  return (
    <nav
      className={`mb-8 p-4 sm:p-5 ${adminSageKpiHighlight}`}
      aria-label="Website CMS quick jumps"
    >
      <p className="flex items-center gap-2 font-royal text-[0.62rem] uppercase tracking-[0.24em] text-[#6d5710]">
        <MapPin className="h-4 w-4" aria-hidden />
        On this page — jump to
      </p>
      <p className="mt-1 text-sm text-[#4d6358]">
        Scroll is long. Use these buttons to find founder, section ↑ ↓ controls, and footer fields.
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        <li>
          <Link
            href="/?edit=1"
            target="_blank"
            className="inline-flex min-h-11 flex-col justify-center rounded-xl border-2 border-[#C9A227] bg-[#F4F0DF] px-3 py-2 text-left shadow-[2px_2px_0_0_#C9A227]"
          >
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#6d5710]">Live homepage editor</span>
            <span className="text-[10px] text-[#4d6358]">Reorder, hide, delete sections on /</span>
          </Link>
        </li>
        {ADMIN_CMS_JUMPS.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="inline-flex min-h-11 flex-col justify-center rounded-xl border-2 border-[#203F30] bg-[#F8F7EF] px-3 py-2 text-left shadow-[2px_2px_0_0_#203F30] hover:bg-[#DCE8DF]"
            >
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#203F30]">{item.label}</span>
              <span className="text-[10px] text-[#4d6358]">{item.hint}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/admin#admin-playbook"
            className="inline-flex min-h-11 items-center rounded-xl border-2 border-[#C9A227] bg-[#F4F0DF] px-4 text-[10px] font-bold uppercase tracking-wider text-[#6d5710]"
          >
            All tasks on dashboard
          </Link>
        </li>
      </ul>
    </nav>
  );
}