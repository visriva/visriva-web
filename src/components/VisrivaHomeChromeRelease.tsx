"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { releaseVisrivaHomeChrome, resetVisrivaHomeChromeClasses } from "@/lib/visriva-home-chrome";

/** Un-hides nav/footer/main on home after first layout pass when intro is not playing. */
export function VisrivaHomeChromeRelease() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (pathname !== "/") {
      resetVisrivaHomeChromeClasses();
      return;
    }
    if (document.documentElement.classList.contains("visriva-intro-pending")) return;
    releaseVisrivaHomeChrome();
  }, [pathname]);

  return null;
}