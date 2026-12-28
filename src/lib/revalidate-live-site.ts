import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { SERVICE_CATALOG_TAG } from "@/lib/services-catalog";

export const SITE_GLOBALS_TAG = "site-globals";
export const WEBSITE_PAGES_TAG = "website-pages";

/** Bust ISR + tagged caches so admin CMS edits show on the public site immediately. */
export function revalidateLiveSite(options?: { slug?: string }) {
  revalidateTag(SITE_GLOBALS_TAG, "max");
  revalidateTag(WEBSITE_PAGES_TAG, "max");
  revalidateTag(SERVICE_CATALOG_TAG, "max");
  revalidateTag("qr-page-content", "max");
  revalidateTag("qr-page-settings", "max");
  revalidateTag("event-galleries", "max");
  revalidateTag("event-photos-settings", "max");

  if (options?.slug) {
    revalidateTag(`website-page-${options.slug}`, "max");
  }

  const paths = [
    "/",
    "/about",
    "/gallery",
    "/rate-card",
    "/quote",
    "/photo-booths",
    "/ai-merchandise",
    "/games-vr",
    "/client-requirements",
    "/reserve",
    "/reviews",
    "/qr",
    "/sitemap.xml",
    "/services/photo-booth",
    "/services/ai-photo-booth",
    "/services/magnet-station",
    "/services/tote-tshirt-station",
    "/services/mug-printing",
    "/services/keychain-station",
  ];

  for (const path of paths) {
    revalidatePath(path);
  }

  revalidatePath("/services/[slug]", "page");
}