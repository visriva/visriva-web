import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseBrowserKey, getSupabaseUrl } from "@/lib/supabase-browser-key";

export const createClient = (cookieStore: Awaited<ReturnType<typeof cookies>>) => {
  const supabaseUrl = getSupabaseUrl();
  const supabaseKey = getSupabaseBrowserKey();
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase URL and publishable/anon key must be set.");
  }

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Parameters<typeof cookieStore.set>[2] }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component; middleware handles session refresh.
        }
      },
    },
  });
};