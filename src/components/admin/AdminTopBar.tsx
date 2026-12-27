import Link from "next/link";
import { BookOpen } from "lucide-react";
import { AdminGlobalSearch } from "@/components/admin/AdminGlobalSearch";
import { adminSageTopBar } from "@/lib/admin-editorial-ui";

export function AdminTopBar({ live }: { live: boolean }) {
  return (
    <div className={`hidden lg:block ${adminSageTopBar}`}>
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3">
        <AdminGlobalSearch />
        <Link
          href="/admin#admin-playbook"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-[#C9A227] bg-[#F4F0DF] px-4 text-[10px] font-bold uppercase tracking-wider text-[#6d5710] shadow-[2px_2px_0_0_#203F30] hover:bg-[#F8F7EF]"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden />
          How-to guide
        </Link>
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
            live ? "border-[#76A77D] bg-[#DCE8DF] text-[#0B5A3D]" : "border-[#C9A227] bg-[#F4F0DF] text-[#6d5710]"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${live ? "bg-emerald-400" : "bg-gold"}`} aria-hidden />
          {live ? "Supabase live & synced" : "Supabase not connected"}
        </span>
      </div>
    </div>
  );
}