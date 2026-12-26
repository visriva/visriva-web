"use client";

declare global {
  interface Window {
    umami?: { track?: (event: string, data?: Record<string, unknown>) => void };
    posthog?: {
      init?: (key: string, opts: Record<string, unknown>) => void;
      capture?: (event: string, props?: Record<string, unknown>) => void;
    };
  }
}

export type TrackProps = Record<string, string | number | boolean>;

/** Dispatches a conversion/event to Umami and/or PostHog when configured. Never throws. */
export function trackEvent(name: string, props?: TrackProps) {
  if (typeof window === "undefined") return;
  try {
    window.umami?.track?.(name, props);
  } catch {
    // no-op
  }
  try {
    window.posthog?.capture?.(name, props);
  } catch {
    // no-op
  }
}