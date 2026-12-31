import type { Metadata } from "next";
import { FAVICON_VERSION } from "@/lib/favicon-version";

/** Canonical favicon assets (master copies live under /public/brand). */
export const SITE_ICONS = {
  png32: "/brand/favicon-32.png",
  ico: "/favicon.ico",
  apple180: "/brand/apple-touch-icon.png",
} as const;

export function siteIconHref(path: string) {
  return `${path}?v=${FAVICON_VERSION}`;
}

export const siteIconsMetadata: NonNullable<Metadata["icons"]> = {
  icon: [
    { url: siteIconHref(SITE_ICONS.png32), type: "image/png", sizes: "32x32" },
    { url: siteIconHref(SITE_ICONS.ico), sizes: "any" },
  ],
  apple: [{ url: siteIconHref(SITE_ICONS.apple180), type: "image/png", sizes: "180x180" }],
  shortcut: siteIconHref(SITE_ICONS.ico),
};