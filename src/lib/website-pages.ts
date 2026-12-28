import "server-only";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { WEBSITE_PAGES_TAG } from "@/lib/revalidate-live-site";
import { WEBSITE_PAGE_SEEDS } from "@/lib/website-page-seeds";
import type { SupabaseClient } from "@supabase/supabase-js";

export type WebsitePagesLoadResult = {
  pages: WebsitePage[];
  dbError: string | null;
  configured: boolean;
};

async function loadOrSeedWebsitePages(supabase: SupabaseClient): Promise<WebsitePagesLoadResult> {
  const first = await supabase.from("website_pages").select("slug").limit(1);
  if (first.error) {
    return { pages: [], dbError: first.error.message, configured: true };
  }

  if (!first.data?.length) {
    const { error: seedErr } = await supabase.from("website_pages").upsert(WEBSITE_PAGE_SEEDS, { onConflict: "slug" });
    if (seedErr) return { pages: [], dbError: seedErr.message, configured: true };
  }

  const { data, error } = await supabase.from("website_pages").select("*").order("name");
  if (error) return { pages: [], dbError: error.message, configured: true };
  return { pages: (data ?? []) as WebsitePage[], dbError: null, configured: true };
}

export type WebsitePage = {
  slug: string;
  name: string;
  status: "draft" | "published";
  eyebrow: string;
  hero_title: string;
  hero_accent: string;
  hero_description: string;
  hero_image: string;
  hero_alt: string;
  intro_title: string;
  intro_copy: string;
  closing_title: string;
  closing_copy: string;
  seo_title: string;
  seo_description: string;
  og_image: string;
  updated_at?: string;
};

async function loadPublishedWebsitePage(slug: string): Promise<WebsitePage | null> {
  const supabase = createAdminClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("website_pages")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;
  return data as WebsitePage;
}

export async function getWebsitePage(slug: string): Promise<WebsitePage | null> {
  const loader = unstable_cache(() => loadPublishedWebsitePage(slug), [`website-page-${slug}`], {
    tags: [WEBSITE_PAGES_TAG, `website-page-${slug}`],
    revalidate: 60,
  });
  return loader();
}

export async function getWebsitePagesAdmin(): Promise<WebsitePagesLoadResult> {
  await connection();
  const supabase = createAdminClient();
  if (!supabase) return { pages: [], dbError: null, configured: false };
  return loadOrSeedWebsitePages(supabase);
}

/** Clears CMS copy/media for a route slug (keeps the page row; sets draft). */
export function blankWebsitePage(slug: string, name: string): WebsitePage {
  return {
    slug,
    name,
    status: "draft",
    eyebrow: "",
    hero_title: "",
    hero_accent: "",
    hero_description: "",
    hero_image: "",
    hero_alt: "",
    intro_title: "",
    intro_copy: "",
    closing_title: "",
    closing_copy: "",
    seo_title: "",
    seo_description: "",
    og_image: "",
  };
}
