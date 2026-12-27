"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

/** Client-side conversion hooks (wa.me delegation). Analytics scripts load separately. */
export function AnalyticsBoot() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!anchor || !(anchor instanceof HTMLAnchorElement)) return;
      const path = window.location.pathname;
      const href = anchor.getAttribute("href") ?? "";
      if (href.includes("wa.me")) {
        trackEvent("whatsapp_click", { surface: path, href: href.slice(0, 200) });
        return;
      }
      if (href.startsWith("/quote") || href.startsWith("/reserve") || href.includes("plan")) {
        trackEvent("cta_click", { surface: path, href: href.slice(0, 200) });
      }
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}