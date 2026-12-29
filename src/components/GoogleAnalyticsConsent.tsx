"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const MEASUREMENT_ID = "G-GTLC8F1PQD";
const CONSENT_KEY = "visriva-ga4-consent-v1";
const DISABLE_KEY = `ga-disable-${MEASUREMENT_ID}`;
type Choice = "granted" | "denied";
type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

export function GoogleAnalyticsConsent() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [choice, setChoice] = useState<Choice | null | undefined>(undefined);
  const [settings, setSettings] = useState(false);
  const lastPage = useRef("");
  const excluded = !pathname || pathname.startsWith("/admin") || pathname.startsWith("/api") ||
    search.has("edit") || search.has("studio") || search.has("preview");

  useEffect(() => {
    try {
      const value = localStorage.getItem(CONSENT_KEY);
      setChoice(value === "granted" || value === "denied" ? value : null);
    } catch { setChoice(null); }
  }, []);

  useEffect(() => {
    const w = window as GoogleWindow;
    const allowed = choice === "granted" && !excluded;
    w[DISABLE_KEY] = !allowed;
    if (!allowed) {
      lastPage.current = "";
      w.gtag?.("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      return;
    }
    const page = window.location.origin + pathname;
    if (!document.getElementById("visriva-ga4-script")) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer?.push(arguments); };
      w.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      w.gtag("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      w.gtag("js", new Date());
      w.gtag("config", MEASUREMENT_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: page });
      const script = document.createElement("script");
      script.id = "visriva-ga4-script";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
      document.head.appendChild(script);
    } else {
      w.gtag?.("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      w.gtag?.("set", "page_location", page);
    }
    if (page !== lastPage.current) {
      let referrer = "";
      try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch { /* omit invalid referrer */ }
      w.gtag?.("event", "page_view", { page_location: page, page_referrer: referrer, page_title: document.title, send_to: MEASUREMENT_ID });
      lastPage.current = page;
    }
  }, [choice, excluded, pathname]);

  function choose(value: Choice) {
    // Disable future collection immediately on opt-out, then persist preference.
    (window as GoogleWindow)[DISABLE_KEY] = value !== "granted" || excluded;
    try { localStorage.setItem(CONSENT_KEY, value); } catch { /* preference remains in memory */ }
    setChoice(value);
    setSettings(false);
  }

  if (excluded || choice === undefined) return null;
  if (choice !== null && !settings) {
    return <button type="button" className="fixed bottom-3 left-3 z-40 rounded-full border border-white/20 bg-[#203F30] px-3 py-1.5 text-[10px] text-white shadow-md" onClick={() => setSettings(true)}>Analytics preferences</button>;
  }

  return (
    <section aria-label="Analytics preferences" className="fixed bottom-4 left-4 z-[70] max-w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-[#C9A227]/50 bg-[#0B2B1F] p-4 text-white shadow-xl">
      <p className="font-display text-lg">Website analytics</p>
      <p className="mt-2 text-xs leading-relaxed text-white/80">Allow Google Analytics to help us understand visits and improve Visriva. Optional analytics is off until you allow it.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="rounded-full border border-white/40 px-4 py-2 text-xs font-semibold text-white" onClick={() => choose("denied")}>Decline</button>
        <button type="button" className="rounded-full bg-[#C9A227] px-4 py-2 text-xs font-semibold text-[#041A13]" onClick={() => choose("granted")}>Allow analytics</button>
      </div>
    </section>
  );
}
