"use client";

import Link from "next/link";
import { SITE_ICONS, siteIconHref } from "@/lib/site-icons";
import { BackTrigger } from "@/components/framer-ui";

/** /qr dedicated flow — no public Navbar; minimal chrome aligned with /reviews. */
export function QrPageChrome({ children }: { children: React.ReactNode }) {
  return (
    <div className="visriva-editorial-flow">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 pt-4 sm:max-w-xl sm:px-6">
        <BackTrigger tone="light" />
        <Link href="/" className="editorial-glass flex items-center gap-2 rounded-full px-3 py-2">
          <img src={siteIconHref(SITE_ICONS.png32)} alt="" width={28} height={28} className="h-7 w-7 object-contain" aria-hidden decoding="async" />
          <span className="vr-type-label font-royal text-[#6d5710]">visriva</span>
        </Link>
      </div>
      {children}
    </div>
  );
}