"use client";

import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { acquireBodyScrollLock } from "@/lib/body-scroll-lock";
import type { HomeIntroView } from "@/lib/home-intro-config";
import { DEFAULT_HOME_INTRO } from "@/lib/home-intro-types";
import { beginVisrivaHomeIntro, releaseVisrivaHomeChrome } from "@/lib/visriva-home-chrome";

const EXIT_MS = 400;

function VisrivaHomeIntroInner({ config }: { config: HomeIntroView }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const skipBuilder = Boolean(searchParams.get("edit") || searchParams.get("studio"));
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  const dismiss = useCallback(() => {
    setExiting(true);
    window.setTimeout(() => {
      releaseVisrivaHomeChrome();
      setVisible(false);
    }, EXIT_MS);
  }, []);

  useLayoutEffect(() => {
    const desktopMotion = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches;
    if (!config.enabled || pathname !== "/" || skipBuilder || !desktopMotion || !document.documentElement.classList.contains("visriva-intro-pending")) {
      releaseVisrivaHomeChrome();
      setVisible(false);
      return;
    }
    beginVisrivaHomeIntro();
    setExiting(false);
    setVisible(true);
  }, [pathname, skipBuilder, config.enabled]);

  useEffect(() => {
    if (!visible || exiting) return;
    const hold = Math.min(config.duration_ms, 600);
    const auto = window.setTimeout(dismiss, hold);
    return () => window.clearTimeout(auto);
  }, [visible, exiting, dismiss, config.duration_ms]);

  useEffect(() => {
    if (!visible || exiting) return;
    return acquireBodyScrollLock();
  }, [visible, exiting]);

  useEffect(() => {
    if (pathname !== "/") return;
    const failsafe = window.setTimeout(() => releaseVisrivaHomeChrome(), Math.min(config.duration_ms, 600) + 500);
    return () => window.clearTimeout(failsafe);
  }, [pathname, config.duration_ms]);

  if (!visible) return null;

  return createPortal(
    <div
      className={`visriva-intro-root fixed inset-0 z-[9990] flex flex-col items-center justify-center px-6 ${exiting ? "is-exiting" : ""}`}
      role="dialog"
      aria-label="Visriva"
      aria-modal="true"
      onClick={dismiss}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        className="absolute right-4 top-4 z-10 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4d6358] underline-offset-2 hover:underline"
      >
        {config.skip_label || "Skip"}
      </button>

      <div className="visriva-intro-logo flex flex-col items-center gap-5 text-center">
        <Image
          src="/brand/visriva-logo.png"
          alt="Visriva"
          width={96}
          height={96}
          priority
          className="h-20 w-20 object-contain sm:h-24 sm:w-24"
        />
        <div>
          <p className="font-royal text-[0.7rem] uppercase tracking-[0.36em] text-[#6d5710] sm:text-xs">{config.kicker}</p>
          <p className="mt-3 font-display text-3xl italic text-[#203F30] sm:text-4xl">{config.line}</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Short desktop home presentation when the initial splash is still pending. */
export function VisrivaHomeIntro({ config }: { config?: HomeIntroView }) {
  const intro = config ?? DEFAULT_HOME_INTRO;
  return (
    <Suspense fallback={null}>
      <VisrivaHomeIntroInner config={intro} />
    </Suspense>
  );
}