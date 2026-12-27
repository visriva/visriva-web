"use client";

import { useEffect } from "react";
import { releaseAllBodyScrollLocks } from "@/lib/body-scroll-lock";

/** Clears stuck body overflow after bfcache restore or iOS tab switch. */
export function ScrollTouchRecovery() {
  useEffect(() => {
    const recover = () => {
      if (document.body.dataset.menu !== "open" && document.visibilityState === "visible") {
        releaseAllBodyScrollLocks();
      }
    };
    window.addEventListener("pageshow", recover);
    document.addEventListener("visibilitychange", recover);
    return () => {
      window.removeEventListener("pageshow", recover);
      document.removeEventListener("visibilitychange", recover);
    };
  }, []);
  return null;
}