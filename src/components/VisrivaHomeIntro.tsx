"use client";

import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { acquireBodyScrollLock } from "@/lib/body-scroll-lock";
import { clearVisrivaIntroPending } from "@/components/VisrivaIntroBootScript";

const SESSION_KEY = "visriva-intro-v2";

function shouldPlayIntro(pathname: string, searchParams: URLSearchParams) {
  if (pathname !== "/") return false;
  if (searchParams.get("edit") || searchParams.get("studio")) return false;
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (sessionStorage.getItem(SESSION_KEY) === "1") return false;
  } catch {
    return false;
  }
  return true;
}

function VisrivaHomeIntroInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => setMounted(true), []);

  const dismiss = useCallback(() => {
    setExiting(true);
    clearVisrivaIntroPending();
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private mode */
    }
    window.setTimeout(() => setVisible(false), 480);
  }, []);

  useLayoutEffect(() => {
    if (!shouldPlayIntro(pathname, searchParams)) {
      clearVisrivaIntroPending();
      setVisible(false);
      return;
    }
    setVisible(true);
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!visible || exiting) return;
    const auto = window.setTimeout(dismiss, 1800);
    return () => window.clearTimeout(auto);
  }, [visible, exiting, dismiss]);

  useEffect(() => {
    if (!visible || exiting) return;
    return acquireBodyScrollLock();
  }, [visible, exiting]);

  if (!mounted || !visible) return null;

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
        className="absolute right-4 top-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4d6358] underline-offset-2 hover:underline"
      >
        Skip
      </button>

      <div className="visriva-intro-logo flex flex-col items-center gap-4 text-center">
        <Image
          src="/brand/visriva-logo.png"
          alt="Visriva"
          width={88}
          height={88}
          priority
          className="h-[4.5rem] w-[4.5rem] object-contain sm:h-20 sm:w-20"
        />
        <div>
          <p className="font-royal text-[0.62rem] uppercase tracking-[0.32em] text-[#6d5710]">Visriva event studio</p>
          <p className="mt-2 font-display text-2xl italic text-[#203F30] sm:text-3xl">moment memorable.</p>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Short first-visit splash on home — sage theme, logo only, once per session. */
export function VisrivaHomeIntro() {
  return (
    <Suspense fallback={null}>
      <VisrivaHomeIntroInner />
    </Suspense>
  );
}