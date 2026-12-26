"use client";

import Script from "next/script";

const umamiScript = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim();
const umamiId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();
const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
const posthogHost = (process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com").replace(/\/$/, "");

export function AnalyticsScripts() {
  return (
    <>
      {umamiScript && umamiId ? (
        <Script src={umamiScript} data-website-id={umamiId} strategy="afterInteractive" defer />
      ) : null}
      {posthogKey ? (
        <Script
          src={`${posthogHost}/static/array.js`}
          strategy="afterInteractive"
          onReady={() => {
            const ph = window.posthog as { init?: (key: string, opts: Record<string, unknown>) => void } | undefined;
            ph?.init?.(posthogKey, {
              api_host: posthogHost,
              person_profiles: "identified_only",
              capture_pageview: true,
              capture_pageleave: true,
            });
          }}
        />
      ) : null}
    </>
  );
}