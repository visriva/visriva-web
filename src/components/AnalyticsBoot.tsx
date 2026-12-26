"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/** Client-side conversion hooks (wa.me delegation). Analytics scripts load separately. */
export function AnalyticsBoot() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href*="wa.me"]');
      if (!anchor || !(anchor instanceof HTMLAnchorElement)) return;
      trackEvent("whatsapp_click", {
        surface: window.location.pathname,
        href: anchor.href.slice(0, 200),
      });
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}