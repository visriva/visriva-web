import "server-only";

/** Server writes + admin reads need the service role key. */
export function hasAdminDatabase(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}

/** Public reads may use anon/publishable key only. */
export function hasPublicDatabase(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return Boolean(url && key);
}

/** In-repo defaults are for local dev and build-time only. */
export function allowStaticContentFallback(): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  return !(hasPublicDatabase() || hasAdminDatabase());
}