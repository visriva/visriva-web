"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Database } from "lucide-react";

const PROJECT_REF = "xrscmgmfqzknjktxwqqb";

export function AdminConnectivityBanner({ live }: { live: boolean }) {
  const [open, setOpen] = useState(false);
  if (live) return null;

  return (
    <div className="border-b border-gold/25 bg-[linear-gradient(90deg,#3d2f0a22,transparent_40%)] px-4 py-3 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-gold/35 bg-gold/10 text-gold">
            <Database className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-cream">Supabase not connected — KPIs and saves are offline</p>
            <p className="text-xs text-mist">Add service role to env, restart dev, or match production secrets.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-gold/35 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-2"
        >
          Setup
          <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </div>
      {open ? (
        <div className="mx-auto mt-3 max-w-[1500px] rounded-xl border border-gold/20 bg-[#041A13]/90 p-4 text-xs text-mist">
          <Link
            href={`https://supabase.com/dashboard/project/${PROJECT_REF}/settings/api`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-2 underline underline-offset-2"
          >
            Supabase API keys →
          </Link>
          <pre className="mt-2 overflow-x-auto rounded-lg border border-white/10 bg-black/30 p-3 font-mono text-[10px] leading-relaxed text-champagne">
            {`NEXT_PUBLIC_SUPABASE_URL=https://${PROJECT_REF}.supabase.co\nSUPABASE_SERVICE_ROLE_KEY=<service_role secret>`}
          </pre>
        </div>
      ) : null}
    </div>
  );
}