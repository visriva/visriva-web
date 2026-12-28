import "server-only";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { SITE_GLOBALS_TAG } from "@/lib/revalidate-live-site";
import { DEFAULT_SITE_GLOBALS, mergeSiteGlobals, type SiteGlobals } from "@/lib/site-globals-types";

async function loadSiteGlobalsFromDb(): Promise<SiteGlobals> {
  const supabase = createAdminClient();
  if (!supabase) return { ...DEFAULT_SITE_GLOBALS };

  const { data, error } = await supabase.from("site_globals").select("content").eq("id", "main").maybeSingle();
  if (error || !data?.content) return { ...DEFAULT_SITE_GLOBALS };
  return mergeSiteGlobals(data.content);
}

const cachedSiteGlobals = unstable_cache(loadSiteGlobalsFromDb, ["site-globals-main"], {
  tags: [SITE_GLOBALS_TAG],
  revalidate: 60,
});

export async function getSiteGlobals(): Promise<SiteGlobals> {
  return withEnvFallback(await cachedSiteGlobals());
}

function withEnvFallback(globals: SiteGlobals): SiteGlobals {
  return {
    ...globals,
    instagram_url: globals.instagram_url || process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    linkedin_url: globals.linkedin_url || process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
  };
}

export async function getSiteGlobalsAdmin(): Promise<SiteGlobals> {
  await connection();
  const supabase = createAdminClient();
  if (!supabase) return { ...DEFAULT_SITE_GLOBALS };

  const { data } = await supabase.from("site_globals").select("content").eq("id", "main").maybeSingle();
  return mergeSiteGlobals(data?.content);
}