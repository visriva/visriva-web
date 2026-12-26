import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseBrowserKey, getSupabaseUrl } from "@/lib/supabase-browser-key";

export const createClient = () => {
  const supabaseUrl = getSupabaseUrl();
  const supabaseKey = getSupabaseBrowserKey();
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase URL and publishable/anon key must be set.");
  }

  return createBrowserClient(supabaseUrl, supabaseKey);
};