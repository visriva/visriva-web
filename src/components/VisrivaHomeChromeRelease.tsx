"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { releaseVisrivaHomeChrome, resetVisrivaHomeChromeClasses } from "@/lib/visriva-home-chrome";

/** Builder / non-home: never leave chrome hidden. Home intro release is handled by VisrivaHomeIntro. */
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